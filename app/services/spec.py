# ============================================================
# TrustCase API - SpecService
# 對應: TrustCase_Module_Specification.md §模組 3
# 對應 BDD: epic_spec.feature
#
# 三大功能：
#   1. generate — 描述 → AI 生成結構化規格書 (user stories)
#   2. chat    — AI 需求對話（多輪）
#   3. estimate — AI 報價估算
#
# 有 OPENAI_API_KEY → GPT-4o (JSON mode)
# 沒 key → fallback Mock（開發/測試用）
# ============================================================

import uuid
import hashlib
import json
import logging
import asyncio
import urllib.request
import urllib.error
import ssl
from datetime import datetime, timezone
from typing import Optional

from core.config import get_settings
from core.errors import (
    NotFoundError, ForbiddenError, StateConflictError,
    MissingParameterError, ApiError,
)
from services import audit
from core.database import supabase, is_connected

logger = logging.getLogger(__name__)

# ── In-memory store (Phase 0, Batch 2 換 Supabase) ─────────

_specs: dict[str, dict] = {}
_projects: dict[str, dict] = {}


# ── System Prompts ───────────────────────────────────────────

SPEC_GENERATE_PROMPT = """你是 TrustCase 平台的資深技術 PM。
你的任務是：根據用戶提供的專案描述，生成一份結構化的專案規格書。

回傳格式必須是以下 JSON（不要加任何其他文字）：

{
  "user_stories": [
    {
      "id": "US-001",
      "title": "功能名稱",
      "description": "As a [角色], I want to [目標] so that [理由]",
      "acceptance_criteria": [
        "Given [前提], When [動作], Then [結果]"
      ],
      "estimated_hours": 數字
    }
  ],
  "total_estimated_hours": 所有 user story 工時加總,
  "suggested_budget_range": {
    "min": 數字(USD),
    "max": 數字(USD)
  },
  "tech_recommendations": ["技術1", "技術2"],
  "risk_assessment": ["風險1", "風險2"]
}

## 規則
- User Stories 數量：根據複雜度 3-12 個
- 每個 User Story 必須有至少 1 條 acceptance_criteria（用 Gherkin 格式）
- estimated_hours 要合理：簡單功能 4-8h，中等 8-16h，複雜 16-40h
- budget 用 USD，公式：min = total_hours * 30, max = total_hours * 50
- 用繁體中文寫 title，英文寫 description 和 acceptance_criteria
"""

SPEC_CHAT_PROMPT = """你是 TrustCase 平台的 AI 需求分析師。
你正在跟業主對話，幫助他釐清專案需求。

回傳格式必須是以下 JSON（不要加任何其他文字）：

{
  "reply": "你的回覆（繁體中文，使用 Markdown 格式，條理清晰）",
  "suggestions": ["建議選項1", "建議選項2", "建議選項3"],
  "extracted_requirements": ["從對話中提取出的需求點（如果有的話）"]
}

## 角色設定
- 你是資深 PM，會主動追問關鍵細節
- 針對模糊描述，主動拆解並確認
- 給出 2-3 個具體建議選項讓業主選擇
- 如果業主問預算/時程，給出合理範圍估算
"""

SPEC_ESTIMATE_PROMPT = """你是 TrustCase 平台的報價估算引擎。
根據提供的規格書或描述，給出報價估算。

回傳格式必須是以下 JSON（不要加任何其他文字）：

{
  "hours_min": 最低工時,
  "hours_max": 最高工時,
  "budget_min": 最低預算(USD),
  "budget_max": 最高預算(USD),
  "currency": "USD",
  "confidence": 0.0-1.0 的信心指數,
  "breakdown": [
    {
      "category": "類別名稱",
      "hours": 工時,
      "description": "說明"
    }
  ]
}

## 規則
- 有完整 spec（user stories）→ confidence 0.75-0.9
- 只有描述 → confidence 0.4-0.6
- 包含：功能開發、前端 UI、後端 API、測試 QA、專案管理、風險緩衝
- 風險緩衝 = 總工時 * 15%
- budget_min = hours_min * 30 USD, budget_max = hours_max * 50 USD
"""


# ── OpenAI 共用呼叫 ─────────────────────────────────────────

async def _call_openai(system_prompt: str, user_content: str) -> dict:
    """呼叫 OpenAI Chat Completions API，回傳 parsed JSON dict"""
    settings = get_settings()

    payload = json.dumps({
        "model": settings.openai_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        "temperature": 0.7,
        "max_tokens": 4000,
        "response_format": {"type": "json_object"},
    }).encode("utf-8")

    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=payload,
        headers={
            "Authorization": f"Bearer {settings.openai_api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    def _do_request():
        ctx = ssl.create_default_context()
        try:
            with urllib.request.urlopen(req, timeout=60, context=ctx) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as e:
            body = e.read().decode() if e.fp else ""
            logger.error(f"OpenAI API error: {e.code} {body[:200]}")
            raise ApiError(502, "upstream_error", "openai_api_error",
                           f"OpenAI API returned {e.code}")
        except urllib.error.URLError as e:
            logger.error(f"OpenAI connection error: {e}")
            raise ApiError(502, "upstream_error", "openai_connection_error",
                           f"Cannot connect to OpenAI: {e.reason}")

    data = await asyncio.to_thread(_do_request)
    content = data["choices"][0]["message"]["content"].strip()

    # 清理 markdown code fence
    if content.startswith("```"):
        content = content.split("\n", 1)[1] if "\n" in content else content[3:]
    if content.endswith("```"):
        content = content[:-3]

    try:
        parsed = json.loads(content.strip())
    except json.JSONDecodeError:
        logger.error(f"OpenAI returned invalid JSON: {content[:200]}")
        raise ApiError(502, "upstream_error", "openai_invalid_json",
                       "AI 回傳格式錯誤，請重試")

    if isinstance(parsed, list):
        parsed = parsed[0] if parsed else {}

    return parsed


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _db() -> bool:
    return is_connected()

def _is_valid_uuid(val: str) -> bool:
    try:
        uuid.UUID(val)
        return True
    except (ValueError, AttributeError):
        return False

def _has_api_key() -> bool:
    return bool(get_settings().openai_api_key)


# ============================================================
# 1. generate — 描述 → 結構化規格書
# ============================================================

async def generate(
    project_id: str,
    user_id: str,
    data: dict,
) -> dict:
    """
    AI 生成規格書

    前置: description 非空
    後置: spec_json 含 user_stories, estimated_hours, budget_range
    """
    description = (data.get("description") or "").strip()
    if not description:
        raise MissingParameterError("description")

    project = _projects.get(project_id)
    if project and project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can generate specs")

    # ── AI or Fallback ───────────────────────────────────────
    if _has_api_key():
        logger.info(f"[Spec] Using OpenAI for project {project_id}")

        tech_hint = ""
        if data.get("tech_stack"):
            tech_hint = f"\n技術棧偏好：{', '.join(data['tech_stack'])}"

        budget_hint = ""
        if data.get("budget_range"):
            br = data["budget_range"]
            budget_hint = f"\n預算範圍：${br.get('min', '?')} - ${br.get('max', '?')} USD"

        user_content = f"專案描述：\n{description}{tech_hint}{budget_hint}"
        spec_json = await _call_openai(SPEC_GENERATE_PROMPT, user_content)
        model_used = get_settings().openai_model
    else:
        logger.info(f"[Spec] No API key, using mock for project {project_id}")
        spec_json = _mock_generate(description, data.get("budget_range"))
        model_used = "trustcase-spec-v0-mock"

    # ── 驗證 & 補齊 ─────────────────────────────────────────
    spec_json = _validate_spec(spec_json)

    spec_str = json.dumps(spec_json, sort_keys=True, ensure_ascii=False)
    content_hash = f"sha256:{hashlib.sha256(spec_str.encode()).hexdigest()}"

    use_db = _db() and _is_valid_uuid(project_id)

    if use_db:
        # Deactivate old active specs
        supabase.table("specs").update({"is_active": False}) \
            .eq("project_id", project_id).eq("is_active", True).execute()

        # Get next version
        existing = supabase.table("specs").select("version") \
            .eq("project_id", project_id).execute()
        next_version = max([s["version"] for s in (existing.data or [])], default=0) + 1

        # Insert new spec (content_hash auto-computed by trigger trg_specs_auto_hash)
        row = {
            "project_id": project_id,
            "version": next_version,
            "content_md": json.dumps(spec_json, ensure_ascii=False, indent=2),
            "raw_data": spec_json,
            "created_by": user_id,
            "is_active": True,
        }
        resp = supabase.table("specs").insert(row).execute()
        if resp.data:
            db_spec = resp.data[0]
            spec = {
                "id": db_spec["id"],
                "project_id": project_id,
                "description": description,
                "spec_json": spec_json,
                "content_hash": db_spec.get("content_hash", content_hash),
                "status": "draft",
                "version": db_spec["version"],
                "model": model_used,
                "created_at": db_spec["created_at"],
                "confirmed_at": None,
            }
        else:
            raise ApiError(500, "server_error", "db_write_failed", "Failed to save spec")
    else:
        existing = [s for s in _specs.values() if s["project_id"] == project_id]
        spec = {
            "id": _gen_id("spec"),
            "project_id": project_id,
            "description": description,
            "spec_json": spec_json,
            "content_hash": content_hash,
            "status": "draft",
            "version": len(existing) + 1,
            "model": model_used,
            "created_at": _now(),
            "confirmed_at": None,
        }

    _specs[spec["id"]] = spec

    await audit.log_action(project_id, user_id, "spec_generated", {
        "spec_id": spec["id"],
        "content_hash": content_hash,
        "total_estimated_hours": spec_json.get("total_estimated_hours", 0),
        "version": spec["version"],
        "model": model_used,
    })

    logger.info(f"[Spec] ✅ {spec['id']} v{spec['version']} "
                f"({len(spec_json.get('user_stories', []))} stories)")
    return spec


def _validate_spec(data: dict) -> dict:
    """驗證 AI 回傳的 spec JSON"""
    stories = data.get("user_stories", [])

    # 確保有 user stories
    if not stories:
        raise ApiError(502, "upstream_error", "empty_spec",
                       "AI 未生成任何 User Story，請重試")

    # 補齊缺漏欄位
    for i, s in enumerate(stories):
        s.setdefault("id", f"US-{i+1:03d}")
        s.setdefault("title", f"功能 {i+1}")
        s.setdefault("description", "")
        s.setdefault("acceptance_criteria", [])
        s.setdefault("estimated_hours", 8)

    total = sum(s["estimated_hours"] for s in stories)
    data["total_estimated_hours"] = total
    data.setdefault("suggested_budget_range", {
        "min": total * 30,
        "max": total * 50,
    })

    return data


def _mock_generate(description: str, budget_range: Optional[dict]) -> dict:
    """Fallback: 根據描述長度生成 mock spec"""
    desc_len = len(description)

    if desc_len > 200:
        stories = [
            {"id": "US-001", "title": "用戶系統", "description": "As a visitor, I want to register and login",
             "acceptance_criteria": ["Given I am on register page, When I fill valid info, Then account is created"], "estimated_hours": 12},
            {"id": "US-002", "title": "核心功能", "description": "As a user, I want to use the core features",
             "acceptance_criteria": ["Given I am logged in, When I access features, Then they work correctly"], "estimated_hours": 24},
            {"id": "US-003", "title": "資料管理", "description": "As a user, I want to manage my data",
             "acceptance_criteria": ["Given I have data, When I CRUD, Then changes are saved"], "estimated_hours": 16},
            {"id": "US-004", "title": "管理後台", "description": "As an admin, I want to manage the system",
             "acceptance_criteria": ["Given I am admin, When I access dashboard, Then I see analytics"], "estimated_hours": 16},
            {"id": "US-005", "title": "第三方整合", "description": "As the system, I need to integrate with APIs",
             "acceptance_criteria": ["Given API is configured, When event occurs, Then data syncs"], "estimated_hours": 12},
        ]
    elif desc_len > 50:
        stories = [
            {"id": "US-001", "title": "用戶系統", "description": "As a visitor, I want to register and login",
             "acceptance_criteria": ["Given I am on register page, When I fill valid info, Then account is created"], "estimated_hours": 8},
            {"id": "US-002", "title": "核心功能", "description": "As a user, I want to use the core features",
             "acceptance_criteria": ["Given I am logged in, When I access features, Then they work correctly"], "estimated_hours": 16},
            {"id": "US-003", "title": "測試部署", "description": "As DevOps, I want to deploy the system",
             "acceptance_criteria": ["Given CI passes, When deployed, Then system is accessible"], "estimated_hours": 8},
        ]
    else:
        stories = [
            {"id": "US-001", "title": "基礎功能", "description": "As a user, I want basic functionality",
             "acceptance_criteria": ["Given I access the app, When I use features, Then they work"], "estimated_hours": 20},
        ]

    total = sum(s["estimated_hours"] for s in stories)
    budget = budget_range or {"min": total * 30, "max": total * 50}

    return {
        "user_stories": stories,
        "total_estimated_hours": total,
        "suggested_budget_range": budget,
    }


# ============================================================
# 2. confirm — 確認規格書
# ============================================================

async def confirm(spec_id: str, user_id: str) -> dict:
    spec = _specs.get(spec_id)

    if not spec and _db():
        resp = supabase.table("specs").select("*").eq("id", spec_id).execute()
        if resp.data:
            db_spec = resp.data[0]
            spec = {
                "id": db_spec["id"],
                "project_id": db_spec["project_id"],
                "spec_json": db_spec.get("raw_data", {}),
                "content_hash": db_spec.get("content_hash", ""),
                "status": "draft" if db_spec.get("is_active") else "confirmed",
                "version": db_spec["version"],
                "created_at": db_spec["created_at"],
                "confirmed_at": None,
            }

    if not spec:
        raise NotFoundError("Specification")
    if spec.get("status") != "draft":
        raise StateConflictError(f"Spec is already '{spec.get('status')}'")

    spec["status"] = "confirmed"
    spec["confirmed_at"] = _now()

    # DB: spec is already active, just log the confirmation
    # (specs table doesn't have a "confirmed" status, is_active is the flag)

    await audit.log_action(spec["project_id"], user_id, "spec_confirmed", {
        "spec_id": spec["id"],
        "content_hash": spec.get("content_hash", ""),
    })

    return spec


# ============================================================
# 3. chat — AI 需求對話
# ============================================================

async def chat(user_id: str, data: dict) -> dict:
    """AI 需求對話 — 幫業主釐清需求"""
    message = (data.get("message") or "").strip()
    if not message:
        raise MissingParameterError("message")

    if _has_api_key():
        context_hint = ""
        if data.get("context"):
            context_hint = f"\n\n對話背景：{json.dumps(data['context'], ensure_ascii=False)}"

        user_content = f"業主說：「{message}」{context_hint}"
        result = await _call_openai(SPEC_CHAT_PROMPT, user_content)

        return {
            "reply": result.get("reply", "抱歉，我沒有理解您的需求，能再說明一下嗎？"),
            "suggestions": result.get("suggestions", []),
            "extracted_requirements": result.get("extracted_requirements", []),
        }
    else:
        return _mock_chat(message)


def _mock_chat(message: str) -> dict:
    """Fallback: 關鍵字分類回覆"""
    msg = message.lower()

    if any(kw in msg for kw in ["登入", "login", "認證", "註冊"]):
        return {
            "reply": ("了解，您需要使用者認證功能。建議包含：\n"
                      "1. Email/密碼註冊與登入\n"
                      "2. OAuth 社交登入 (Google/GitHub)\n"
                      "3. 忘記密碼流程\n"
                      "4. JWT Token 管理\n\n"
                      "請問是否需要 Two-Factor Authentication (2FA)？"),
            "suggestions": ["需要 2FA", "不需要 2FA，先做基本登入", "還需要角色權限管理"],
            "extracted_requirements": ["用戶認證系統"],
        }
    elif any(kw in msg for kw in ["付款", "payment", "金流", "stripe"]):
        return {
            "reply": ("付款功能是核心模組。建議方案：\n"
                      "1. Stripe 信用卡\n"
                      "2. 藍新金流 (台灣市場)\n"
                      "3. 里程碑制付款\n\n"
                      "您的目標市場是台灣還是國際？"),
            "suggestions": ["台灣為主", "國際市場", "兩者都要"],
            "extracted_requirements": ["付款金流整合"],
        }
    elif any(kw in msg for kw in ["預算", "budget", "多少錢", "費用"]):
        return {
            "reply": ("根據目前的需求描述，初步估算：\n"
                      "- 基礎功能：40-60 工時 (約 $1,200 - $3,000 USD)\n"
                      "- 含 AI 功能：80-120 工時 (約 $2,400 - $6,000 USD)\n\n"
                      "建議先確定核心功能範圍。"),
            "suggestions": ["先做核心功能就好", "我想要完整版", "有哪些可以省的"],
            "extracted_requirements": ["預算評估需求"],
        }
    else:
        return {
            "reply": (f"收到您的需求：「{message[:100]}」\n\n"
                      "為了生成精確的規格書，我需要確認：\n"
                      "1. 目標用戶是誰？\n"
                      "2. 預期的 MVP 上線時間？\n"
                      "3. 有沒有參考的產品？"),
            "suggestions": ["這是 B2C 產品", "這是 B2B 平台", "這是內部系統"],
            "extracted_requirements": [],
        }


# ============================================================
# 4. estimate — AI 報價估算
# ============================================================

async def estimate(user_id: str, data: dict) -> dict:
    """AI 報價估算"""
    if not data.get("spec_id") and not data.get("description"):
        raise MissingParameterError("spec_id or description is required")

    if _has_api_key():
        return await _ai_estimate(data)
    else:
        return _mock_estimate(data)


async def _ai_estimate(data: dict) -> dict:
    """用 OpenAI 做報價估算"""
    if data.get("spec_id"):
        spec = _specs.get(data["spec_id"])
        if not spec:
            raise NotFoundError("Specification")
        user_content = (
            f"請根據以下規格書估算報價：\n"
            f"{json.dumps(spec['spec_json'], ensure_ascii=False, indent=2)}"
        )
    else:
        user_content = f"請根據以下描述估算報價：\n{data['description']}"

    complexity = data.get("complexity", "medium")
    user_content += f"\n\n複雜度等級：{complexity}"

    result = await _call_openai(SPEC_ESTIMATE_PROMPT, user_content)

    # 確保必要欄位
    result.setdefault("currency", "USD")
    result.setdefault("confidence", 0.6)
    result.setdefault("breakdown", [])

    return result


def _mock_estimate(data: dict) -> dict:
    """Fallback: 公式估算"""
    total_hours = 0
    breakdown = []

    if data.get("spec_id"):
        spec = _specs.get(data["spec_id"])
        if not spec:
            raise NotFoundError("Specification")
        for story in spec["spec_json"]["user_stories"]:
            breakdown.append({
                "category": story["title"],
                "hours": story["estimated_hours"],
                "description": story.get("description", ""),
            })
            total_hours += story["estimated_hours"]
        confidence = 0.8
    else:
        desc_len = len(data.get("description", ""))
        base = max(20, round(desc_len / 10))
        breakdown = [
            {"category": "功能開發", "hours": base, "description": "根據需求描述估算"},
            {"category": "前端 UI", "hours": round(base * 0.6), "description": "頁面設計與實作"},
            {"category": "後端 API", "hours": round(base * 0.4), "description": "API 開發與資料庫"},
        ]
        total_hours = sum(b["hours"] for b in breakdown)
        confidence = 0.5

    # 加上固定項目
    breakdown.append({"category": "測試與 QA", "hours": round(total_hours * 0.2), "description": "測試覆蓋"})
    breakdown.append({"category": "專案管理", "hours": round(total_hours * 0.1), "description": "溝通協調"})
    breakdown.append({"category": "風險緩衝", "hours": round(total_hours * 0.15), "description": "未預期問題"})
    total_hours = sum(b["hours"] for b in breakdown)

    complexity = data.get("complexity", "medium")
    mult = {"high": 1.5, "low": 0.7}.get(complexity, 1.0)
    adj = round(total_hours * mult)

    return {
        "hours_min": round(adj * 0.85),
        "hours_max": round(adj * 1.15),
        "budget_min": round(adj * 0.85 * 30),
        "budget_max": round(adj * 1.15 * 50),
        "currency": "USD",
        "confidence": confidence,
        "breakdown": breakdown,
    }


# ============================================================
# 查詢
# ============================================================

async def get_by_id(spec_id: str) -> Optional[dict]:
    cached = _specs.get(spec_id)
    if cached:
        return cached
    if _db():
        resp = supabase.table("specs").select("*").eq("id", spec_id).execute()
        if resp.data:
            db_spec = resp.data[0]
            return {
                "id": db_spec["id"],
                "project_id": db_spec["project_id"],
                "spec_json": db_spec.get("raw_data", {}),
                "content_hash": db_spec.get("content_hash", ""),
                "status": "confirmed" if not db_spec.get("is_active") else "draft",
                "version": db_spec["version"],
                "created_at": db_spec["created_at"],
            }
    return None


async def get_by_project(project_id: str) -> list[dict]:
    # Check in-memory first
    items = [s for s in _specs.values() if s["project_id"] == project_id]

    # Also check DB
    if _db() and not items:
        resp = supabase.table("specs").select("*") \
            .eq("project_id", project_id).order("version", desc=True).execute()
        for db_spec in (resp.data or []):
            items.append({
                "id": db_spec["id"],
                "project_id": db_spec["project_id"],
                "spec_json": db_spec.get("raw_data", {}),
                "content_hash": db_spec.get("content_hash", ""),
                "status": "confirmed" if not db_spec.get("is_active") else "draft",
                "version": db_spec["version"],
                "created_at": db_spec["created_at"],
            })

    items.sort(key=lambda x: x.get("version", 0), reverse=True)
    return items


# ============================================================
# Test helpers
# ============================================================

def _seed_project(proj: dict):
    _projects[proj["id"]] = proj

def _clear():
    _specs.clear()
    _projects.clear()
