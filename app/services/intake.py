# ============================================================
# TrustCase API - IntakeService (AI 需求補齊 Agent)
# 對應: TrustCase_PRD.md §史詩 2 - AI 規格化
#
# 核心概念：
#   用戶輸入模糊需求 (e.g. "我想做電商")
#   → AI Agent 自動補齊完整專案規格
#   → 回傳結構化 JSON
#
# 有 OPENAI_API_KEY → GPT-4o (JSON mode)
# 沒 key → fallback 關鍵字模板 (開發/測試用)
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
from core.errors import MissingParameterError, ApiError
from services import audit

logger = logging.getLogger(__name__)

# ── In-memory store (Phase 0, 之後換 DB) ────────────────────

_store: dict[str, dict] = {}


# ── System Prompt ────────────────────────────────────────────
# 這是整個 Intake Agent 的靈魂
# 設計原則：讓 AI 扮演資深 PM，從一句話展開完整專案規格

SYSTEM_PROMPT = """你是 TrustCase 平台的資深專案分析師。
你的任務是：當用戶輸入一句模糊的專案需求，你要自動補齊成一份完整的專案規格。

你必須用繁體中文回覆，回傳格式必須是以下 JSON（不要加任何其他文字）：

{
  "project_name": "專案名稱 (15字以內，精準描述)",
  "project_type": "web | mobile | ai | fullstack | other",
  "description": "完整專案描述 (300-600字)。必須包含：1. 專案目標概述 2. 拆解出所有子系統及其功能 3. 每個子系統列出具體功能點",
  "estimated_timeline": "X-Y 個月",
  "required_skills": ["技能1", "技能2", "..."],
  "difficulty": "初級 | 中等 | 中高等 | 高級",
  "budget_range": {
    "min": 數字(USD),
    "max": 數字(USD),
    "currency": "USD"
  },
  "suggested_milestones": [
    {
      "title": "里程碑名稱",
      "description": "里程碑描述",
      "percentage": 佔比(所有里程碑加總必須 = 100)
    }
  ],
  "risk_factors": ["風險1", "風險2", "風險3"]
}

## 描述撰寫規則

description 是最重要的欄位，你要像資深 PM 一樣展開：

範例：
用戶輸入：「我想做電商」
你的 description：「此專案旨在打造一個具備完整購物流程的線上電商平台。主要功能涵蓋：
用戶系統：註冊登入（含第三方登入 Google/Facebook）、會員等級制度、收貨地址管理、訂單歷史查詢。
商品系統：多層分類檢索、多規格商品管理 (SKU)、商品評論與評分系統、收藏清單。
購物流程：購物車管理、促銷折扣碼、結帳頁面、訂單確認通知。
金物流整合：對接第三方金流（如綠界 ECPay、Line Pay）及物流追蹤 API。
後台管理：訂單處理與狀態更新、庫存預警機制、銷售數據報表與匯出。」

## 里程碑規則
- 最少 3 個，最多 6 個
- percentage 加總必須 = 100
- 順序要合理：設計 → 核心開發 → 整合測試 → 上線

## 預算規則
- 根據專案複雜度給合理範圍 (USD)
- 簡單: $3,000-$8,000
- 中等: $8,000-$20,000
- 中高等: $15,000-$40,000
- 高級: $30,000-$80,000+

## 技能規則
- 只列實際需要的技術棧
- 如果用戶沒指定，根據 project_type 推薦主流技術
"""


# ── OpenAI API 呼叫 ─────────────────────────────────────────

async def _call_openai(user_input: str) -> dict:
    """呼叫 OpenAI Chat Completions API"""
    settings = get_settings()

    user_prompt = f"用戶需求：「{user_input}」\n\n請根據以上需求，補齊完整的專案規格 JSON。"

    payload = json.dumps({
        "model": settings.openai_model,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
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
    except json.JSONDecodeError as e:
        logger.error(f"OpenAI returned invalid JSON: {content[:200]}")
        raise ApiError(502, "upstream_error", "openai_invalid_json",
                       f"AI 回傳格式錯誤，請重試")

    if isinstance(parsed, list):
        parsed = parsed[0] if parsed else {}

    return parsed


# ── 結果驗證 & 自動修正 ─────────────────────────────────────

def _validate(data: dict) -> dict:
    """驗證 AI 回傳的 JSON，自動修正常見問題"""

    required = ["project_name", "project_type", "description",
                "difficulty", "estimated_timeline", "required_skills"]

    for field in required:
        if field not in data or not data[field]:
            raise ApiError(502, "upstream_error", "incomplete_response",
                           f"AI 回傳缺少欄位: {field}")

    # project_type 白名單
    valid_types = {"web", "mobile", "ai", "fullstack", "other"}
    if data["project_type"] not in valid_types:
        data["project_type"] = "other"

    # difficulty 白名單
    valid_diff = {"初級", "中等", "中高等", "高級"}
    if data["difficulty"] not in valid_diff:
        data["difficulty"] = "中等"

    # budget_range 預設
    if "budget_range" not in data or not isinstance(data["budget_range"], dict):
        data["budget_range"] = {"min": 5000, "max": 15000, "currency": "USD"}
    data["budget_range"].setdefault("currency", "USD")

    # milestones 百分比修正
    milestones = data.get("suggested_milestones", [])
    if milestones:
        total = sum(m.get("percentage", 0) for m in milestones)
        if total != 100 and total > 0:
            for m in milestones:
                m["percentage"] = round(m.get("percentage", 0) * 100 / total)
            # 尾差補到最後一個
            diff = 100 - sum(m["percentage"] for m in milestones)
            milestones[-1]["percentage"] += diff
        data["suggested_milestones"] = milestones

    # risk_factors 預設
    if not data.get("risk_factors"):
        data["risk_factors"] = ["需求變更風險", "時程延誤風險"]

    return data


# ── Fallback 模板 (沒 API Key 時用) ─────────────────────────

TEMPLATES = {
    "ecommerce": {
        "project_name": "全功能電商平台",
        "project_type": "web",
        "description": (
            "此專案旨在打造一個具備完整購物流程的線上電商平台。"
            "主要功能涵蓋：\n"
            "用戶系統：註冊登入（含第三方登入 Google/Facebook）、會員等級制度、收貨地址管理、訂單歷史查詢。\n"
            "商品系統：多層分類檢索、多規格商品管理 (SKU)、商品評論與評分系統、收藏清單。\n"
            "購物流程：購物車管理、促銷折扣碼、結帳頁面、訂單確認通知。\n"
            "金物流整合：對接第三方金流（如綠界 ECPay、Line Pay）及物流追蹤 API。\n"
            "後台管理：訂單處理與狀態更新、庫存預警機制、銷售數據報表與匯出。"
        ),
        "difficulty": "中高等",
        "estimated_timeline": "3-4 個月",
        "required_skills": ["UI/UX", "Next.js", "Node.js", "PostgreSQL", "Redis", "AWS"],
        "budget_range": {"min": 15000, "max": 35000, "currency": "USD"},
        "suggested_milestones": [
            {"title": "UI/UX 設計", "description": "Wireframe、視覺設計、Design System", "percentage": 15},
            {"title": "用戶與商品系統", "description": "會員系統、商品 CRUD、分類檢索", "percentage": 25},
            {"title": "購物流程", "description": "購物車、結帳、折扣碼", "percentage": 25},
            {"title": "金物流整合", "description": "金流串接、物流 API、通知系統", "percentage": 20},
            {"title": "測試與上線", "description": "整合測試、效能優化、部署上線", "percentage": 15},
        ],
        "risk_factors": ["金流串接 API 變動風險", "SKU 複雜度可能超出預期", "第三方物流 API 整合延遲"],
    },
    "saas": {
        "project_name": "SaaS 管理平台",
        "project_type": "web",
        "description": (
            "此專案目標是建構一個多租戶 SaaS 管理平台，提供企業客戶線上管理工具。"
            "主要功能涵蓋：\n"
            "租戶管理：多租戶隔離架構、租戶設定與客製化、使用量追蹤。\n"
            "用戶權限：角色權限控管 (RBAC)、團隊管理、邀請碼機制。\n"
            "核心功能模組：根據業務需求客製化的核心模組、RESTful API。\n"
            "訂閱計費：方案管理、Stripe 訂閱整合、發票與帳單歷史。\n"
            "管理後台：使用分析儀表板、系統健康監控、客服工單系統。"
        ),
        "difficulty": "高級",
        "estimated_timeline": "4-6 個月",
        "required_skills": ["React", "Node.js", "PostgreSQL", "Redis", "Stripe API", "Docker", "AWS"],
        "budget_range": {"min": 25000, "max": 50000, "currency": "USD"},
        "suggested_milestones": [
            {"title": "架構設計與基礎建設", "description": "多租戶架構、CI/CD、資料庫設計", "percentage": 20},
            {"title": "用戶與權限系統", "description": "RBAC、團隊管理、SSO", "percentage": 20},
            {"title": "核心業務模組", "description": "主功能開發、API 設計", "percentage": 25},
            {"title": "訂閱計費整合", "description": "Stripe 整合、方案管理、帳單", "percentage": 20},
            {"title": "測試部署上線", "description": "負載測試、安全稽核、上線", "percentage": 15},
        ],
        "risk_factors": ["多租戶資料隔離複雜度", "Stripe 計費邏輯變動", "效能在多租戶場景下的挑戰"],
    },
    "mobile_app": {
        "project_name": "行動應用 App",
        "project_type": "mobile",
        "description": (
            "此專案旨在開發一款跨平台行動應用程式 (iOS/Android)。"
            "主要功能涵蓋：\n"
            "用戶系統：手機號碼/Email 註冊、社群登入、個人資料管理。\n"
            "核心功能：根據需求定義的主要功能模組、離線快取支援。\n"
            "推播通知：Firebase Cloud Messaging 整合、通知排程管理。\n"
            "資料同步：雲端資料同步、本地端快取策略。\n"
            "上架準備：App Store / Google Play 上架、版本更新機制。"
        ),
        "difficulty": "中等",
        "estimated_timeline": "2-3 個月",
        "required_skills": ["React Native", "TypeScript", "Firebase", "UI/UX"],
        "budget_range": {"min": 8000, "max": 20000, "currency": "USD"},
        "suggested_milestones": [
            {"title": "UI/UX 設計", "description": "App 原型設計、互動設計", "percentage": 20},
            {"title": "核心功能開發", "description": "主功能模組、API 串接", "percentage": 35},
            {"title": "推播與資料同步", "description": "FCM 整合、離線快取", "percentage": 25},
            {"title": "測試與上架", "description": "裝置測試、App Store 審核", "percentage": 20},
        ],
        "risk_factors": ["iOS/Android 平台差異", "App Store 審核可能被退件", "推播通知在不同裝置表現差異"],
    },
    "chatbot": {
        "project_name": "AI 智能客服系統",
        "project_type": "ai",
        "description": (
            "此專案目標是開發一套 AI 驅動的智能客服系統。"
            "主要功能涵蓋：\n"
            "對話引擎：基於 LLM 的自然語言理解、多輪對話管理、意圖識別。\n"
            "知識庫：企業知識庫建構、RAG 檢索增強生成、文件上傳與解析。\n"
            "管道整合：網頁聊天插件、LINE Bot、Facebook Messenger。\n"
            "後台管理：對話歷史查詢、常見問題設定、客服轉接機制。\n"
            "分析報表：對話滿意度統計、熱門問題排行、回應時間分析。"
        ),
        "difficulty": "中高等",
        "estimated_timeline": "2-4 個月",
        "required_skills": ["Python", "LangChain", "OpenAI API", "React", "PostgreSQL", "Docker"],
        "budget_range": {"min": 12000, "max": 30000, "currency": "USD"},
        "suggested_milestones": [
            {"title": "對話引擎核心", "description": "LLM 整合、多輪對話、RAG", "percentage": 30},
            {"title": "知識庫系統", "description": "文件解析、向量資料庫、檢索", "percentage": 25},
            {"title": "管道整合", "description": "Web Widget、LINE Bot、Messenger", "percentage": 25},
            {"title": "後台與上線", "description": "管理介面、報表、部署", "percentage": 20},
        ],
        "risk_factors": ["LLM 回答品質不穩定", "RAG 召回率需持續優化", "API Token 成本控管"],
    },
}

KEYWORD_MAP = {
    "ecommerce": ["電商", "購物", "商城", "賣東西", "網路商店", "線上商店", "shop", "ecommerce", "e-commerce"],
    "saas": ["saas", "訂閱", "多租戶", "平台", "管理系統", "後台系統", "dashboard"],
    "mobile_app": ["app", "手機", "行動", "ios", "android", "react native", "flutter"],
    "chatbot": ["chatbot", "聊天機器人", "客服", "ai助手", "bot", "line bot", "對話"],
}


def _match_template(text: str) -> Optional[str]:
    """用關鍵字比對模板"""
    lower = text.lower()
    for key, keywords in KEYWORD_MAP.items():
        if any(kw in lower for kw in keywords):
            return key
    return None


# ── 主函式 ───────────────────────────────────────────────────

async def analyze(user_id: str, data: dict) -> dict:
    """
    核心 API：模糊需求 → 完整專案規格

    用戶輸入: "我想做電商"
    回傳:     完整的 project_name, description, milestones, budget... 全部補齊
    """
    raw_input = (data.get("input") or "").strip()
    if not raw_input:
        raise MissingParameterError("input")

    preferred_budget = data.get("preferred_budget")
    settings = get_settings()
    intake_id = _gen_id("intk")
    content_hash = hashlib.sha256(raw_input.encode()).hexdigest()[:16]

    # ── 決定用 AI 還是模板 ───────────────────────────────────
    if settings.openai_api_key:
        # 真打 GPT-4o
        logger.info(f"[Intake] Using OpenAI ({settings.openai_model}) for: {raw_input[:50]}...")
        result = await _call_openai(raw_input)
        result = _validate(result)
        model_used = settings.openai_model
    else:
        # Fallback 模板
        logger.info(f"[Intake] No API key, using template fallback for: {raw_input[:50]}...")
        template_key = _match_template(raw_input)

        if template_key:
            result = {**TEMPLATES[template_key]}
            model_used = "trustcase-intake-v0-template"
        else:
            # 無法比對 → 通用回傳
            result = {
                "project_name": f"專案：{raw_input[:15]}",
                "project_type": "other",
                "description": f"此專案基於用戶需求「{raw_input}」而建立。由於目前未配置 AI 分析引擎，請手動補齊詳細規格後再建案。",
                "difficulty": "中等",
                "estimated_timeline": "2-3 個月",
                "required_skills": ["依需求而定"],
                "budget_range": {"min": 5000, "max": 15000, "currency": "USD"},
                "suggested_milestones": [
                    {"title": "需求確認與設計", "description": "確認詳細需求、UI 設計", "percentage": 25},
                    {"title": "核心開發", "description": "主功能開發", "percentage": 40},
                    {"title": "測試與上線", "description": "測試、部署", "percentage": 35},
                ],
                "risk_factors": ["需求尚未細化，可能有變更風險"],
            }
            model_used = "trustcase-intake-v0-generic"

    # 覆蓋用戶指定的預算
    if preferred_budget and isinstance(preferred_budget, dict):
        result["budget_range"].update(preferred_budget)

    # ── 組裝最終結果 ─────────────────────────────────────────

    final = {
        "intake_id": intake_id,
        "project_name": result["project_name"],
        "project_type": result["project_type"],
        "description": result["description"],
        "estimated_timeline": result["estimated_timeline"],
        "required_skills": result["required_skills"],
        "difficulty": result["difficulty"],
        "budget_range": result["budget_range"],
        "suggested_milestones": result.get("suggested_milestones", []),
        "risk_factors": result.get("risk_factors", []),
        "content_hash": content_hash,
        "model": model_used,
        "generated_at": _now(),
    }

    # 存 in-memory
    _store[intake_id] = final

    # Audit log (intake 階段尚無 project，使用 intake_id 做追蹤)
    await audit.log_action(
        intake_id,
        user_id,
        "intake.analyze",
        {
            "intake_id": intake_id,
            "input_length": len(raw_input),
            "project_type": final["project_type"],
            "difficulty": final["difficulty"],
            "model": model_used,
            "content_hash": content_hash,
        },
    )

    logger.info(f"[Intake] ✅ {intake_id} → {final['project_name']} ({final['difficulty']})")
    return final


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(intake_id: str) -> Optional[dict]:
    return _store.get(intake_id)


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ── Test utilities ───────────────────────────────────────────

def _clear():
    _store.clear()

def _get_all() -> list[dict]:
    return list(_store.values())
