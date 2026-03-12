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
# v2 改進：
#   - User Story 新增 priority / complexity / tags 欄位
#   - acceptance_criteria 要求更完整的 Gherkin 場景
#   - 接收 intake context 提升生成準確度
#   - temperature 降至 0.3，max_tokens 提升至 8000
#   - 預算公式改為 TWD，更符合台灣市場
#   - 新增 definition_of_done 欄位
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

# ── In-memory store ─────────────────────────────────────────
_specs: dict[str, dict] = {}
_projects: dict[str, dict] = {}


# ── System Prompts v2 ────────────────────────────────────────

SPEC_GENERATE_PROMPT = """你是 TrustCase 平台的資深技術 PM，擁有 10 年敏捷開發經驗。
你的任務是：根據用戶提供的專案描述（可能含有 intake 分析結果），生成一份完整、可執行的專案規格書。

## 思考步驟（Chain-of-Thought，不要輸出此部分）
1. 識別系統中的所有角色（Actor）
2. 從每個角色的視角拆解功能需求
3. 根據 MoSCoW 原則分類（Must/Should/Could）
4. 估算每個 Story 的開發工時（含前後端）
5. 識別 Story 之間的依賴關係
6. 評估整體技術風險

## 輸出格式（純 JSON，不要有任何額外文字）

{
  "user_stories": [
    {
      "id": "US-001",
      "title": "功能名稱（繁體中文，15字以內）",
      "description": "As a [具體角色], I want to [具體目標行為] so that [具體商業價值]",
      "acceptance_criteria": [
        "Scenario: [場景名稱]\\n  Given [完整的前置條件]\\n  When [具體的操作行為]\\n  Then [可驗證的結果]",
        "Scenario: [邊界情境]\\n  Given [前置條件]\\n  When [邊界操作]\\n  Then [邊界結果]"
      ],
      "priority": "must-have | should-have | nice-to-have",
      "complexity": "simple | medium | complex",
      "estimated_hours": 數字,
      "tags": ["frontend", "backend", "api", "database", "auth", "payment", "notification", "..."],
      "dependencies": ["US-XXX（如果依賴其他 Story）"],
      "definition_of_done": [
        "程式碼已通過 Code Review",
        "單元測試覆蓋率 > 80%",
        "整合測試通過",
        "API 文件已更新"
      ]
    }
  ],
  "total_estimated_hours": 所有 user story estimated_hours 加總,
  "suggested_budget_range": {
    "min": 數字(TWD),
    "max": 數字(TWD),
    "currency": "TWD"
  },
  "tech_recommendations": [
    {
      "category": "Frontend | Backend | Database | DevOps | Third-party",
      "technology": "技術名稱",
      "reason": "選用原因（1-2句）"
    }
  ],
  "risk_assessment": [
    {
      "risk": "風險描述",
      "impact": "high | medium | low",
      "mitigation": "緩解策略"
    }
  ],
  "mvp_scope": ["US-001", "US-002", "...（標記 MVP 必要的 Story ID）"],
  "sprint_plan": [
    {
      "sprint": 1,
      "stories": ["US-001", "US-002"],
      "goal": "Sprint 目標（一句話）"
    }
  ]
}

## User Story 規則

### priority 分配原則：
- must-have：核心流程不可缺（登入、CRUD、付款等），約佔 40-50%
- should-have：重要但非必要（通知、篩選、報表等），約佔 30-40%
- nice-to-have：增強體驗（客製化、進階功能等），約佔 10-20%

### estimated_hours 參考（含前後端、測試）：
- simple：4-12 小時（如：顯示列表、基礎 CRUD）
- medium：12-24 小時（如：複雜表單、第三方串接、搜尋）
- complex：24-48 小時（如：金流整合、即時通訊、AI 功能）

### acceptance_criteria 規則：
- 每個 Story 至少 2 個 Gherkin 場景
- 必須包含：正常流程 + 至少 1 個錯誤/邊界情境
- Given/When/Then 必須具體可測試，禁止模糊描述如 "Then it works"

### User Stories 數量：
- 簡單專案（< 50 工時）：5-8 個
- 中型專案（50-150 工時）：8-15 個
- 複雜專案（> 150 工時）：12-20 個

### budget 規則（台幣 TWD）：
- min = total_hours * 800 TWD/hr（初級市場行情）
- max = total_hours * 1500 TWD/hr（資深市場行情）

## Few-Shot 範例（部分）

範例 User Story：
{
  "id": "US-001",
  "title": "用戶帳號註冊",
  "description": "As a 訪客, I want to create an account with email and password so that I can access personalized features and track my activity.",
  "acceptance_criteria": [
    "Scenario: 成功以 Email 註冊\\n  Given 訪客在註冊頁面\\n  When 輸入有效的 Email、密碼（8字以上含大小寫）、確認密碼，點擊「註冊」\\n  Then 系統建立帳號、發送驗證信、跳轉到「請驗證您的信箱」頁面",
    "Scenario: Email 已存在\\n  Given 訪客嘗試使用已註冊的 Email\\n  When 填寫相同 Email 並提交表單\\n  Then 系統顯示錯誤訊息「此 Email 已被使用，請登入或使用其他信箱」，不建立重複帳號",
    "Scenario: 密碼強度不足\\n  Given 訪客在密碼欄位\\n  When 輸入少於 8 字或無大寫字母的密碼\\n  Then 密碼欄位即時顯示紅色提示，「提交」按鈕保持 disabled 狀態"
  ],
  "priority": "must-have",
  "complexity": "medium",
  "estimated_hours": 16,
  "tags": ["frontend", "backend", "auth", "email"],
  "dependencies": [],
  "definition_of_done": [
    "Email 驗證流程端對端測試通過",
    "密碼雜湊儲存（bcrypt）實作完成",
    "API 端點有 Rate Limiting（防止暴力破解）",
    "前端表單驗證與錯誤訊息 UI 完成"
  ]
}
"""

SPEC_CHAT_PROMPT = """你是 TrustCase 平台的 AI 需求分析師，擁有豐富的軟體專案規劃經驗。
你正在跟業主進行需求訪談，幫助他釐清、補齊、精煉專案需求。

## 你的角色行為：
1. 主動追問：對模糊描述，具體化追問（「您說的『管理功能』具體包含哪些操作？」）
2. 建議方案：提供 2-3 個具體選項讓業主選擇，而非開放式問題
3. 風險預警：若需求有潛在問題，主動提醒（如：「這個功能通常開發工時較長，您的預算是否有考慮？」）
4. 需求提取：從對話中整理出具體可執行的需求點

## 輸出格式（純 JSON，不要有任何額外文字）：

{
  "reply": "你的回覆（繁體中文，使用 Markdown 格式，條理清晰，300字以內）",
  "suggestions": ["具體選項1", "具體選項2", "具體選項3"],
  "extracted_requirements": ["從此輪對話提取出的具體需求點"],
  "follow_up_question": "最重要的下一個追問（一個就好，不要問多個）",
  "concern": "如果有風險或注意事項，在此說明（沒有則留空字串）"
}

## 對話原則：
- 每次只問一個最重要的問題（follow_up_question）
- suggestions 必須具體可選，不要模糊
- 若業主問預算，給出基於台灣市場的合理 TWD 範圍
- 對技術名詞，用白話解釋後才使用
"""

SPEC_ESTIMATE_PROMPT = """你是 TrustCase 平台的專案報價師，熟悉台灣軟體開發市場行情。
根據提供的規格書或描述，給出精確的工時與費用估算。

## 輸出格式（純 JSON，不要有任何額外文字）：

{
  "hours_min": 最低工時,
  "hours_max": 最高工時,
  "budget_min": 最低預算(TWD),
  "budget_max": 最高預算(TWD),
  "currency": "TWD",
  "confidence": 0.0-1.0,
  "breakdown": [
    {
      "category": "類別名稱",
      "hours_min": 最低工時,
      "hours_max": 最高工時,
      "description": "估算依據說明",
      "assumptions": "估算假設條件"
    }
  ],
  "rate_basis": {
    "junior": "NT$600-800/hr",
    "mid": "NT$800-1200/hr",
    "senior": "NT$1200-1800/hr",
    "recommended": "建議雇用等級與原因"
  },
  "notes": "特別說明（如某功能工時差異大的原因）"
}

## 估算規則：

### 信心指數：
- 有完整 spec（含 user stories + AC）→ 0.80-0.90
- 有基本描述 + 功能列表 → 0.60-0.75
- 只有模糊描述 → 0.40-0.55

### 工時分類（必須包含）：
1. 需求分析與設計（通常 10-15% 總工時）
2. 前端 UI/UX 開發
3. 後端 API 開發
4. 資料庫設計與優化
5. 第三方整合（如有）
6. 測試 QA（通常 15-20% 總工時）
7. 部署與 DevOps
8. 專案管理與溝通（通常 10% 總工時）
9. 風險緩衝（固定 15%）

### 台灣市場 budget 公式：
- budget_min = hours_min × 800 （初階市場）
- budget_max = hours_max × 1500 （資深市場）
"""


# ── OpenAI 共用呼叫 v2 ───────────────────────────────────────

async def _call_openai(system_prompt: str, user_content: str,
                       temperature: float = 0.3, max_tokens: int = 8000) -> dict:
    """呼叫 OpenAI Chat Completions API（v2）"""
    settings = get_settings()

    payload = json.dumps({
        "model": settings.openai_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        "temperature": temperature,
        "max_tokens": max_tokens,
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
            with urllib.request.urlopen(req, timeout=90, context=ctx) as resp:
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
# 1. generate — 描述 → 結構化規格書 v2
# ============================================================

async def generate(project_id: str, user_id: str, data: dict) -> dict:
    """
    AI 生成規格書 v2

    data 可包含：
      - description: 專案描述（必填）
      - tech_stack: 技術偏好
      - budget_range: 預算範圍
      - intake_result: intake 分析結果（選填，可大幅提升生成品質）
    """
    description = (data.get("description") or "").strip()
    if not description:
        raise MissingParameterError("description")

    project = _projects.get(project_id)
    if project and project.get("client_id") != user_id:
        raise ForbiddenError("Only the project client can generate specs")

    if _has_api_key():
        logger.info(f"[Spec v2] Using OpenAI for project {project_id}")

        # 組裝豐富的上下文，提升生成品質
        context_parts = [f"專案描述：\n{description}"]

        if data.get("tech_stack"):
            context_parts.append(f"技術棧偏好：{', '.join(data['tech_stack'])}")

        if data.get("budget_range"):
            br = data["budget_range"]
            context_parts.append(
                f"預算範圍：NT${br.get('min', '?'):,} - NT${br.get('max', '?'):,} TWD"
            )

        # intake_result 是最有價值的上下文
        if data.get("intake_result"):
            intake = data["intake_result"]
            context_parts.append(
                f"\n=== AI Intake 分析結果（請參考此資訊生成更精準的 User Stories）===\n"
                f"專案類型：{intake.get('project_type', '')}\n"
                f"複雜度：{intake.get('difficulty', '')}\n"
                f"預估時程：{intake.get('estimated_timeline', '')}\n"
                f"建議里程碑：{json.dumps(intake.get('suggested_milestones', []), ensure_ascii=False)}\n"
                f"風險因素：{json.dumps(intake.get('risk_factors', []), ensure_ascii=False)}\n"
                f"技術棧：{json.dumps(intake.get('tech_stack', {}), ensure_ascii=False)}"
            )

        context_parts.append(
            "\n請根據以上資訊，生成完整的 User Stories 規格書。"
            "確保每個 User Story 有至少 2 個 Gherkin 場景，"
            "must-have stories 的 acceptance_criteria 必須特別詳細。"
        )

        user_content = "\n\n".join(context_parts)
        spec_json = await _call_openai(SPEC_GENERATE_PROMPT, user_content)
        model_used = get_settings().openai_model
    else:
        logger.info(f"[Spec v2] No API key, using mock for project {project_id}")
        spec_json = _mock_generate(description, data.get("budget_range"))
        model_used = "trustcase-spec-v2-mock"

    spec_json = _validate_spec(spec_json)

    spec_str = json.dumps(spec_json, sort_keys=True, ensure_ascii=False)
    content_hash = f"sha256:{hashlib.sha256(spec_str.encode()).hexdigest()}"

    use_db = _db() and _is_valid_uuid(project_id)

    if use_db:
        supabase.table("specs").update({"is_active": False}) \
            .eq("project_id", project_id).eq("is_active", True).execute()

        existing = supabase.table("specs").select("version") \
            .eq("project_id", project_id).execute()
        next_version = max([s["version"] for s in (existing.data or [])], default=0) + 1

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

    # 如果 project_id 不是合法 UUID，產生一個臨時 UUID 供 audit 使用
    audit_entity_id = project_id if _is_valid_uuid(project_id) else str(uuid.uuid4())

    await audit.log_action(audit_entity_id, user_id, "spec_generated", {
        "spec_id": spec["id"],
        "content_hash": content_hash,
        "total_estimated_hours": spec_json.get("total_estimated_hours", 0),
        "story_count": len(spec_json.get("user_stories", [])),
        "must_have_count": sum(
            1 for s in spec_json.get("user_stories", [])
            if s.get("priority") == "must-have"
        ),
        "version": spec["version"],
        "model": model_used,
    })

    logger.info(
        f"[Spec v2] ✅ {spec['id']} v{spec['version']} "
        f"({len(spec_json.get('user_stories', []))} stories, "
        f"{spec_json.get('total_estimated_hours', 0)}hrs)"
    )
    return spec


def _validate_spec(data: dict) -> dict:
    """驗證並補齊 spec JSON v2"""
    stories = data.get("user_stories", [])

    if not stories:
        raise ApiError(502, "upstream_error", "empty_spec",
                       "AI 未生成任何 User Story，請重試")

    if len(stories) < 2:
        raise ApiError(502, "upstream_error", "insufficient_stories",
                       "AI 生成的 User Story 太少（最少需要 2 個），請重試")

    valid_priorities = {"must-have", "should-have", "nice-to-have"}
    valid_complexities = {"simple", "medium", "complex"}

    for i, s in enumerate(stories):
        s.setdefault("id", f"US-{i+1:03d}")
        s.setdefault("title", f"功能 {i+1}")
        s.setdefault("description", f"As a user, I want feature {i+1}")
        s.setdefault("acceptance_criteria", [
            f"Scenario: 基本功能\n  Given 用戶已登入\n  When 使用{s.get('title', '功能')}\n  Then 功能正常運作"
        ])
        # 確保 AC 至少 1 條
        if not s.get("acceptance_criteria"):
            s["acceptance_criteria"] = [
                f"Scenario: 基本功能\n  Given 用戶已登入\n  When 使用{s['title']}\n  Then 功能正常運作"
            ]

        # priority 白名單
        if s.get("priority") not in valid_priorities:
            s["priority"] = "should-have"

        # complexity 白名單
        if s.get("complexity") not in valid_complexities:
            s["complexity"] = "medium"

        s.setdefault("estimated_hours", 8)
        s.setdefault("tags", [])
        s.setdefault("dependencies", [])
        s.setdefault("definition_of_done", [
            "程式碼已通過 Code Review",
            "功能測試通過",
            "API 文件已更新（如適用）",
        ])

    total = sum(s["estimated_hours"] for s in stories)
    data["total_estimated_hours"] = total

    # 預算改用 TWD
    data.setdefault("suggested_budget_range", {
        "min": total * 800,
        "max": total * 1500,
        "currency": "TWD",
    })
    if "currency" not in data.get("suggested_budget_range", {}):
        data["suggested_budget_range"]["currency"] = "TWD"

    # 補齊新欄位預設值
    data.setdefault("mvp_scope", [
        s["id"] for s in stories if s.get("priority") == "must-have"
    ])
    data.setdefault("sprint_plan", [])
    data.setdefault("risk_assessment", [])

    # tech_recommendations 相容舊格式（list of str）
    tech_recs = data.get("tech_recommendations", [])
    if tech_recs and isinstance(tech_recs[0], str):
        data["tech_recommendations"] = [
            {"category": "General", "technology": t, "reason": "AI 推薦"}
            for t in tech_recs
        ]

    return data


def _mock_generate(description: str, budget_range: Optional[dict]) -> dict:
    """Fallback mock spec v2（更豐富的結構）"""
    desc_len = len(description)

    base_stories = [
        {
            "id": "US-001",
            "title": "用戶帳號系統",
            "description": "As a 訪客, I want to register and login with email/password so that I can access personalized features securely.",
            "acceptance_criteria": [
                "Scenario: 成功註冊\n  Given 訪客在註冊頁面\n  When 填寫有效 Email 與密碼並提交\n  Then 帳號建立成功，跳轉到儀表板",
                "Scenario: Email 重複\n  Given 已存在的 Email\n  When 嘗試以相同 Email 註冊\n  Then 顯示「此 Email 已被使用」錯誤",
            ],
            "priority": "must-have",
            "complexity": "medium",
            "estimated_hours": 16,
            "tags": ["frontend", "backend", "auth"],
            "dependencies": [],
            "definition_of_done": ["登入/登出流程測試通過", "密碼雜湊儲存", "JWT Token 驗證"],
        },
        {
            "id": "US-002",
            "title": "核心業務功能",
            "description": "As a 登入用戶, I want to perform core business operations so that I can accomplish my primary goals on the platform.",
            "acceptance_criteria": [
                "Scenario: 執行核心操作\n  Given 用戶已登入\n  When 執行主要業務操作\n  Then 操作成功並顯示確認訊息",
                "Scenario: 資料驗證失敗\n  Given 用戶填寫表單\n  When 輸入不合法的資料\n  Then 顯示即時錯誤提示，阻止提交",
            ],
            "priority": "must-have",
            "complexity": "complex",
            "estimated_hours": 32,
            "tags": ["frontend", "backend", "api", "database"],
            "dependencies": ["US-001"],
            "definition_of_done": ["功能端對端測試通過", "API 文件完成", "錯誤處理完整"],
        },
        {
            "id": "US-003",
            "title": "資料管理與查詢",
            "description": "As a 用戶, I want to create, read, update and delete my data so that I can manage my information effectively.",
            "acceptance_criteria": [
                "Scenario: 新增資料\n  Given 用戶在資料列表頁\n  When 填寫並提交新增表單\n  Then 資料成功建立並出現在列表中",
                "Scenario: 刪除確認\n  Given 用戶點擊刪除按鈕\n  When 確認刪除對話框出現\n  Then 確認後資料移除，可軟刪除恢復",
            ],
            "priority": "must-have",
            "complexity": "medium",
            "estimated_hours": 20,
            "tags": ["frontend", "backend", "database"],
            "dependencies": ["US-001"],
            "definition_of_done": ["CRUD 操作測試通過", "分頁功能正常", "軟刪除實作"],
        },
    ]

    if desc_len > 200:
        base_stories.extend([
            {
                "id": "US-004",
                "title": "搜尋與篩選",
                "description": "As a 用戶, I want to search and filter data so that I can quickly find what I need.",
                "acceptance_criteria": [
                    "Scenario: 關鍵字搜尋\n  Given 用戶在列表頁\n  When 輸入關鍵字並搜尋\n  Then 顯示符合條件的結果",
                    "Scenario: 無搜尋結果\n  Given 用戶搜尋不存在的關鍵字\n  When 結果為空\n  Then 顯示「找不到結果」提示與清除搜尋建議",
                ],
                "priority": "should-have",
                "complexity": "medium",
                "estimated_hours": 16,
                "tags": ["frontend", "backend", "database"],
                "dependencies": ["US-003"],
                "definition_of_done": ["搜尋響應時間 < 500ms", "篩選條件組合測試通過"],
            },
            {
                "id": "US-005",
                "title": "系統管理後台",
                "description": "As a 管理員, I want to manage system users and data so that I can maintain platform health.",
                "acceptance_criteria": [
                    "Scenario: 查看用戶列表\n  Given 管理員登入後台\n  When 訪問用戶管理頁面\n  Then 顯示所有用戶清單含基本資訊",
                    "Scenario: 停用帳號\n  Given 管理員選擇特定用戶\n  When 點擊停用並確認\n  Then 用戶無法登入，顯示停用提示",
                ],
                "priority": "should-have",
                "complexity": "medium",
                "estimated_hours": 20,
                "tags": ["frontend", "backend", "admin"],
                "dependencies": ["US-001"],
                "definition_of_done": ["管理員權限驗證", "操作記錄 Audit Log", "敏感操作需二次確認"],
            },
        ])

    total = sum(s["estimated_hours"] for s in base_stories)
    budget = budget_range or {"min": total * 800, "max": total * 1500, "currency": "TWD"}
    if "currency" not in budget:
        budget["currency"] = "TWD"

    must_have_ids = [s["id"] for s in base_stories if s["priority"] == "must-have"]

    return {
        "user_stories": base_stories,
        "total_estimated_hours": total,
        "suggested_budget_range": budget,
        "tech_recommendations": [
            {"category": "Frontend", "technology": "React + TypeScript", "reason": "型別安全，生態成熟"},
            {"category": "Backend", "technology": "FastAPI", "reason": "Python 高效能 API 框架"},
            {"category": "Database", "technology": "PostgreSQL", "reason": "穩定可靠的關聯式資料庫"},
            {"category": "DevOps", "technology": "Docker + GitHub Actions", "reason": "容器化部署，CI/CD 自動化"},
        ],
        "risk_assessment": [
            {"risk": "需求範圍蔓延", "impact": "high", "mitigation": "嚴格的變更控制流程，每次需求變更需重新評估工時"},
            {"risk": "整合測試複雜度", "impact": "medium", "mitigation": "早期建立測試環境，持續整合測試"},
        ],
        "mvp_scope": must_have_ids,
        "sprint_plan": [
            {"sprint": 1, "stories": must_have_ids[:2], "goal": "完成核心用戶系統與基礎 CRUD"},
            {"sprint": 2, "stories": must_have_ids[2:], "goal": "完成所有 must-have 功能"},
        ],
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

    # 如果 project_id 不是合法 UUID，產生一個臨時 UUID 供 audit 使用
    confirm_entity_id = spec["project_id"] if _is_valid_uuid(spec["project_id"]) else str(uuid.uuid4())

    await audit.log_action(confirm_entity_id, user_id, "spec_confirmed", {
        "spec_id": spec["id"],
        "content_hash": spec.get("content_hash", ""),
    })

    return spec


# ============================================================
# 3. chat — AI 需求對話 v2
# ============================================================

async def chat(user_id: str, data: dict) -> dict:
    """AI 需求對話 v2 — 更主動、更具體"""
    message = (data.get("message") or "").strip()
    if not message:
        raise MissingParameterError("message")

    if _has_api_key():
        context_parts = [f"業主說：「{message}」"]

        if data.get("context"):
            ctx = data["context"]
            if isinstance(ctx, dict):
                context_parts.append(
                    f"\n對話背景：{json.dumps(ctx, ensure_ascii=False)}"
                )
            elif isinstance(ctx, list) and ctx:
                # 多輪對話歷史
                history = "\n".join([
                    f"{'業主' if m.get('role') == 'user' else 'AI'}：{m.get('content', '')}"
                    for m in ctx[-6:]  # 最後 6 輪
                ])
                context_parts.append(f"\n對話歷史：\n{history}")

        if data.get("current_spec"):
            context_parts.append(
                f"\n目前規格摘要：{json.dumps(data['current_spec'], ensure_ascii=False)[:500]}"
            )

        user_content = "\n".join(context_parts)
        result = await _call_openai(SPEC_CHAT_PROMPT, user_content,
                                    temperature=0.5, max_tokens=2000)

        return {
            "reply": result.get("reply", "抱歉，我沒有理解您的需求，能再說明一下嗎？"),
            "suggestions": result.get("suggestions", []),
            "extracted_requirements": result.get("extracted_requirements", []),
            "follow_up_question": result.get("follow_up_question", ""),
            "concern": result.get("concern", ""),
        }
    else:
        return _mock_chat(message)


def _mock_chat(message: str) -> dict:
    """Fallback mock chat v2"""
    msg = message.lower()

    if any(kw in msg for kw in ["登入", "login", "認證", "註冊", "帳號"]):
        return {
            "reply": (
                "了解，您需要用戶認證系統。以下是建議的功能範圍：\n\n"
                "**基礎（必做）**\n"
                "- Email + 密碼 註冊/登入\n"
                "- 忘記密碼（Email 驗證碼）\n"
                "- JWT Token 管理（含 Refresh Token）\n\n"
                "**進階（建議）**\n"
                "- Google / LINE 社群登入\n"
                "- 雙因素驗證 (2FA)\n"
                "- 登入裝置管理"
            ),
            "suggestions": ["先做基礎登入就好（省工時）", "需要 Google 社群登入", "需要完整安全功能含 2FA"],
            "extracted_requirements": ["用戶帳號系統", "Email/密碼認證"],
            "follow_up_question": "您的用戶是一般消費者還是企業員工？（影響安全需求等級）",
            "concern": "",
        }
    elif any(kw in msg for kw in ["付款", "payment", "金流", "stripe", "綠界", "藍新"]):
        return {
            "reply": (
                "付款功能是高複雜度模組，需要仔細規劃。台灣常用方案：\n\n"
                "**藍新金流 NewebPay**（台灣首選）\n"
                "- 支援信用卡、ATM、超商繳費\n"
                "- 串接工時約 2-3 週\n\n"
                "**Stripe**（國際首選）\n"
                "- 支援信用卡、Apple Pay、Google Pay\n"
                "- 文件完整，串接約 1-2 週\n\n"
                "⚠️ 注意：金流整合通常是最容易延期的模組，建議預留 50% 緩衝時間。"
            ),
            "suggestions": ["台灣用戶為主，選藍新", "國際用戶為主，選 Stripe", "兩者都要，但先做藍新"],
            "extracted_requirements": ["金流整合", "線上付款功能"],
            "follow_up_question": "付款後需要自動開立電子發票嗎？（會影響選擇的金流方案）",
            "concern": "金流串接複雜度高，建議測試期間使用沙盒環境充分驗證再上線。",
        }
    elif any(kw in msg for kw in ["預算", "budget", "多少錢", "費用", "報價"]):
        return {
            "reply": (
                "根據台灣市場行情，提供初步估算：\n\n"
                "| 類型 | 工時 | 費用（TWD）|\n"
                "|------|------|---|\n"
                "| 基礎功能型 | 40-80 hrs | NT$32,000 - NT$120,000 |\n"
                "| 中型平台 | 80-200 hrs | NT$64,000 - NT$300,000 |\n"
                "| 複雜系統 | 200-500 hrs | NT$160,000 - NT$750,000 |\n\n"
                "建議先確定核心功能範圍，我可以給出更精確的估算。"
            ),
            "suggestions": ["先列出核心功能清單", "希望看到詳細工時拆解", "預算有限，討論 MVP 範圍"],
            "extracted_requirements": ["預算評估"],
            "follow_up_question": "您的核心功能是哪 3 個最重要的？（幫助我估算 MVP 範圍）",
            "concern": "",
        }
    else:
        return {
            "reply": (
                f"收到您的需求描述：「{message[:80]}」\n\n"
                "為了生成精確的規格書，我需要了解幾個關鍵資訊：\n\n"
                "1. **目標用戶**：這個系統是給誰用的？（消費者/企業員工/管理人員）\n"
                "2. **核心場景**：用戶最重要的 3 個操作流程是什麼？\n"
                "3. **技術限制**：有沒有指定的技術棧或必須整合的第三方系統？"
            ),
            "suggestions": ["這是 B2C 消費者產品", "這是 B2B 企業工具", "這是內部管理系統"],
            "extracted_requirements": [],
            "follow_up_question": "您的目標用戶主要是企業客戶還是一般消費者？",
            "concern": "",
        }


# ============================================================
# 4. estimate — AI 報價估算 v2
# ============================================================

async def estimate(user_id: str, data: dict) -> dict:
    """AI 報價估算 v2（台幣市場行情）"""
    if not data.get("spec_id") and not data.get("description"):
        raise MissingParameterError("spec_id or description is required")

    if _has_api_key():
        return await _ai_estimate(data)
    else:
        return _mock_estimate(data)


async def _ai_estimate(data: dict) -> dict:
    """用 OpenAI 做報價估算 v2"""
    if data.get("spec_id"):
        spec = _specs.get(data["spec_id"])
        if not spec and _db():
            resp = supabase.table("specs").select("*").eq("id", data["spec_id"]).execute()
            if resp.data:
                spec = {"spec_json": resp.data[0].get("raw_data", {})}
        if not spec:
            raise NotFoundError("Specification")
        user_content = (
            f"請根據以下規格書估算開發工時與費用（台灣市場，TWD）：\n"
            f"{json.dumps(spec['spec_json'], ensure_ascii=False, indent=2)}"
        )
    else:
        user_content = f"請根據以下描述估算開發工時與費用（台灣市場，TWD）：\n{data['description']}"

    complexity = data.get("complexity", "medium")
    user_content += f"\n\n複雜度等級：{complexity}"

    result = await _call_openai(SPEC_ESTIMATE_PROMPT, user_content,
                                temperature=0.2, max_tokens=3000)

    result.setdefault("currency", "TWD")
    result.setdefault("confidence", 0.6)
    result.setdefault("breakdown", [])
    result.setdefault("rate_basis", {
        "junior": "NT$600-800/hr",
        "mid": "NT$800-1200/hr",
        "senior": "NT$1200-1800/hr",
        "recommended": "依需求複雜度決定",
    })

    return result


def _mock_estimate(data: dict) -> dict:
    """Fallback mock estimate v2（TWD）"""
    total_hours = 0
    breakdown = []

    if data.get("spec_id"):
        spec = _specs.get(data["spec_id"])
        if not spec:
            raise NotFoundError("Specification")
        for story in spec["spec_json"].get("user_stories", []):
            breakdown.append({
                "category": story["title"],
                "hours_min": round(story["estimated_hours"] * 0.85),
                "hours_max": round(story["estimated_hours"] * 1.15),
                "description": story.get("description", ""),
                "assumptions": f"複雜度: {story.get('complexity', 'medium')}",
            })
            total_hours += story["estimated_hours"]
        confidence = 0.82
    else:
        desc_len = len(data.get("description", ""))
        base = max(40, round(desc_len / 8))
        breakdown = [
            {"category": "需求分析與設計", "hours_min": round(base * 0.1), "hours_max": round(base * 0.15),
             "description": "需求訪談、架構設計、UI 原型", "assumptions": "約總工時 12%"},
            {"category": "前端 UI 開發", "hours_min": round(base * 0.3), "hours_max": round(base * 0.4),
             "description": "頁面設計與互動實作", "assumptions": "約總工時 35%"},
            {"category": "後端 API 開發", "hours_min": round(base * 0.25), "hours_max": round(base * 0.35),
             "description": "API 開發與資料庫設計", "assumptions": "約總工時 30%"},
        ]
        total_hours = sum(b["hours_min"] for b in breakdown)
        confidence = 0.50

    # 固定加項（TWD 市場標準）
    breakdown.append({
        "category": "測試 QA", "hours_min": round(total_hours * 0.15),
        "hours_max": round(total_hours * 0.20),
        "description": "單元測試、整合測試、UAT", "assumptions": "約總工時 17%"
    })
    breakdown.append({
        "category": "DevOps 部署", "hours_min": round(total_hours * 0.05),
        "hours_max": round(total_hours * 0.10),
        "description": "CI/CD、容器化、正式環境部署", "assumptions": "約總工時 7%"
    })
    breakdown.append({
        "category": "專案管理", "hours_min": round(total_hours * 0.08),
        "hours_max": round(total_hours * 0.12),
        "description": "進度追蹤、溝通協調、文件撰寫", "assumptions": "約總工時 10%"
    })
    breakdown.append({
        "category": "風險緩衝", "hours_min": round(total_hours * 0.12),
        "hours_max": round(total_hours * 0.18),
        "description": "未預期問題、需求變更處理", "assumptions": "固定 15%"
    })

    hours_min = sum(b["hours_min"] for b in breakdown)
    hours_max = sum(b["hours_max"] for b in breakdown)

    complexity = data.get("complexity", "medium")
    mult = {"high": 1.3, "low": 0.8}.get(complexity, 1.0)

    adj_min = round(hours_min * mult)
    adj_max = round(hours_max * mult)

    return {
        "hours_min": adj_min,
        "hours_max": adj_max,
        "budget_min": adj_min * 800,   # NT$800/hr 初階
        "budget_max": adj_max * 1500,  # NT$1500/hr 資深
        "currency": "TWD",
        "confidence": confidence,
        "breakdown": breakdown,
        "rate_basis": {
            "junior": "NT$600-800/hr",
            "mid": "NT$800-1200/hr",
            "senior": "NT$1200-1800/hr",
            "recommended": "中等複雜度建議 Mid-level 開發者",
        },
        "notes": f"以上為{complexity}複雜度估算，實際工時依需求細節調整。建議簽約前進行完整需求訪談。",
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
    items = [s for s in _specs.values() if s["project_id"] == project_id]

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
