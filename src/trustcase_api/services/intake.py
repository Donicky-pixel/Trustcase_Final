# ============================================================
# TrustCase API - IntakeService (Project Intake Agent)
# 對應: TrustCase_PRD.md §史詩 2 - AI 規格化
# Phase 0: 關鍵字模板  |  Phase 1: Claude/OpenAI API
# ============================================================

import uuid
import hashlib
import json
from datetime import datetime, timezone
from typing import Optional

from ..core.errors import MissingParameterError, ValidationError, ApiError
from . import audit


_intake_results: dict[str, dict] = {}

TEMPLATES = {
    "ecommerce": {
        "project_name": "全方位電商平台", "project_type": "web", "difficulty": "中高等", "timeline": "3-4 個月",
        "budget": {"min": 15000, "max": 35000},
        "skills": ["UI/UX Design", "Next.js", "Node.js", "PostgreSQL", "Redis", "Stripe API", "AWS S3", "Docker"],
        "modules": [
            {"name": "用戶系統", "features": ["註冊登入（含第三方登入）", "會員等級管理", "收貨地址管理", "個人資料設定"]},
            {"name": "商品系統", "features": ["分類與檢索", "多規格商品管理 (SKU)", "商品評論系統", "商品收藏與比較"]},
            {"name": "購物流程", "features": ["購物車管理", "促銷折扣碼", "結帳流程", "訂單追蹤"]},
            {"name": "金物流整合", "features": ["信用卡付款", "超商取貨付款", "物流狀態追蹤", "退款處理"]},
            {"name": "管理後台", "features": ["訂單處理與管理", "庫存預警系統", "銷售數據報表", "促銷活動管理"]},
        ],
        "risks": ["金流整合的安全性與 PCI 合規", "商品 SKU 組合的複雜度", "高併發促銷活動的效能瓶頸", "物流 API 對接的穩定性"],
    },
    "delivery": {
        "project_name": "即時外送平台", "project_type": "mobile", "difficulty": "高級", "timeline": "5-7 個月",
        "budget": {"min": 30000, "max": 60000},
        "skills": ["React Native", "Node.js", "PostgreSQL", "Redis", "Socket.io", "Google Maps API", "Firebase", "AWS"],
        "modules": [
            {"name": "消費者端", "features": ["餐廳瀏覽與搜尋", "即時菜單與訂購", "訂單即時追蹤", "評價系統"]},
            {"name": "商家端", "features": ["菜單管理", "訂單接收與處理", "營業時間管理", "銷售報表"]},
            {"name": "外送員端", "features": ["接單與導航", "配送狀態回報", "收入明細", "即時通訊"]},
            {"name": "平台後台", "features": ["區域管理", "抽成設定", "爭議處理", "數據分析儀表板"]},
        ],
        "risks": ["三端同步的即時性要求", "地圖導航與 GPS 精確度", "高峰期的系統承載能力", "外送員調度演算法的複雜度"],
    },
    "saas": {
        "project_name": "SaaS 專案管理工具", "project_type": "web", "difficulty": "中高等", "timeline": "4-5 個月",
        "budget": {"min": 20000, "max": 40000},
        "skills": ["React", "TypeScript", "Node.js", "PostgreSQL", "Redis", "WebSocket", "Stripe Billing", "Docker"],
        "modules": [
            {"name": "工作空間", "features": ["團隊建立與邀請", "角色與權限管理", "通知中心", "活動日誌"]},
            {"name": "專案管理", "features": ["看板 (Kanban) 視圖", "甘特圖時間軸", "任務指派與排程", "標籤與篩選"]},
            {"name": "協作功能", "features": ["即時留言與討論", "檔案共享", "@提及通知", "版本歷史"]},
            {"name": "訂閱計費", "features": ["多層級方案", "訂閱管理", "用量計費", "發票管理"]},
        ],
        "risks": ["多租戶資料隔離的複雜度", "即時協作的技術難度", "SaaS 定價策略的市場驗證", "使用者留存與 onboarding 體驗"],
    },
    "chatbot": {
        "project_name": "AI 智能客服系統", "project_type": "ai", "difficulty": "高級", "timeline": "3-5 個月",
        "budget": {"min": 20000, "max": 45000},
        "skills": ["Python", "FastAPI", "LangChain", "OpenAI API", "pgvector", "React", "WebSocket", "Docker"],
        "modules": [
            {"name": "AI 對話引擎", "features": ["自然語言理解 (NLU)", "意圖辨識", "上下文管理", "多輪對話"]},
            {"name": "知識庫管理", "features": ["文件上傳與解析", "向量檢索 (RAG)", "知識庫版本控制", "自動更新排程"]},
            {"name": "多渠道整合", "features": ["網站嵌入 Widget", "LINE Official", "Facebook Messenger", "API 接入"]},
            {"name": "管理後台", "features": ["對話記錄與分析", "意圖訓練介面", "回應品質評分", "人工接管轉派"]},
        ],
        "risks": ["AI 回答幻覺 (Hallucination) 的控制", "RAG 檢索精確度調校", "API 呼叫成本的不可預測性", "敏感資料的隱私處理"],
    },
    "course": {
        "project_name": "線上學習平台", "project_type": "web", "difficulty": "中高等", "timeline": "4-5 個月",
        "budget": {"min": 18000, "max": 38000},
        "skills": ["Next.js", "Node.js", "PostgreSQL", "AWS S3", "CloudFront CDN", "Stripe", "FFmpeg", "Redis"],
        "modules": [
            {"name": "課程系統", "features": ["影片上傳與串流", "章節與進度管理", "隨堂測驗", "完課證書"]},
            {"name": "學員系統", "features": ["學習儀表板", "筆記功能", "討論區", "學習歷程"]},
            {"name": "講師系統", "features": ["課程建立工具", "學員數據分析", "收入報表", "公告管理"]},
            {"name": "營運後台", "features": ["課程審核", "退款處理", "促銷管理", "平台抽成設定"]},
        ],
        "risks": ["影片串流的頻寬成本控制", "大檔案上傳的穩定性", "影片版權保護 (DRM)", "跨時區的排程管理"],
    },
    "booking": {
        "project_name": "線上預約管理系統", "project_type": "web", "difficulty": "中等", "timeline": "2-3 個月",
        "budget": {"min": 8000, "max": 18000},
        "skills": ["Next.js", "Node.js", "PostgreSQL", "Twilio", "Google Calendar API", "Tailwind CSS", "Vercel"],
        "modules": [
            {"name": "預約系統", "features": ["服務時段設定", "線上預約", "自動提醒 (Email/SMS)", "候補排隊"]},
            {"name": "客戶管理", "features": ["客戶資料庫", "預約歷史", "備註與標籤", "黑名單管理"]},
            {"name": "員工排班", "features": ["班表管理", "休假設定", "服務指派", "工時統計"]},
            {"name": "管理後台", "features": ["營收報表", "熱門時段分析", "客戶回訪率", "多分店管理"]},
        ],
        "risks": ["時區與日曆同步的複雜度", "SMS/Email 通知的可靠性", "多分店排班衝突處理", "尖峰時段的預約衝突"],
    },
}

KEYWORD_MAP = {
    "ecommerce": ["電商", "購物", "ecommerce", "shop", "網路商店", "商城", "網購"],
    "delivery": ["外送", "uber eats", "food", "delivery", "美食", "foodpanda"],
    "saas": ["saas", "管理工具", "project management", "看板", "kanban", "jira", "asana"],
    "chatbot": ["chatbot", "聊天機器人", "客服", "ai 客服", "智能客服", "rag"],
    "course": ["課程", "udemy", "學習", "course", "線上教學", "教育", "lms"],
    "booking": ["預約", "掛號", "booking", "排班", "診所", "美容", "美髮"],
}


def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _detect_template(text: str) -> Optional[dict]:
    lower = text.lower()
    for key, keywords in KEYWORD_MAP.items():
        if any(kw in lower for kw in keywords):
            return TEMPLATES[key]
    return None


async def analyze(user_id: str, data: dict) -> dict:
    input_text = (data.get("input") or "").strip()
    if len(input_text) < 2:
        raise MissingParameterError("input")

    template = _detect_template(input_text)

    if template:
        modules = template["modules"]
        module_desc = "\n".join(f"【{m['name']}】{'、'.join(m['features'])}" for m in modules)
        description = (
            f"此專案旨在打造「{template['project_name']}」，"
            f"源自業主需求：「{input_text}」。\n\n"
            f"主要功能模組涵蓋：\n{module_desc}。\n\n"
            f"技術建議採用 {'、'.join(template['skills'][:4])} 等技術棧，"
            f"預估開發時程約 {template['timeline']}，"
            f"難度評級為「{template['difficulty']}」。"
        )
        user_stories = [
            {
                "title": m["name"],
                "story": f"身為使用者，我想要{m['features'][0]}，以便能順利使用{m['name']}功能",
                "acceptance_criteria": [f"系統應支援「{f}」功能且運作正常" for f in m["features"]],
            }
            for m in modules[:6]
        ]
        budget = data.get("preferred_budget") or template["budget"]
        half = len(modules) // 2 + 1
        milestones = [
            {"title": "第一階段：基礎建設與核心模組", "description": f"完成 {'、'.join(m['name'] for m in modules[:half])}", "percentage": 40},
            {"title": "第二階段：進階功能與整合", "description": f"完成 {'、'.join(m['name'] for m in modules[half:])}", "percentage": 35},
            {"title": "第三階段：測試、優化與上線", "description": "端對端測試、效能優化、CI/CD 部署、文件交付", "percentage": 25},
        ]

        result = {
            "intake_id": _gen_id("intk"),
            "project_name": template["project_name"],
            "project_type": template["project_type"],
            "description": description,
            "difficulty": template["difficulty"],
            "estimated_timeline": template["timeline"],
            "required_skills": template["skills"],
            "budget_range": {"min": budget["min"], "max": budget["max"], "currency": "USD"},
            "user_stories": user_stories,
            "suggested_milestones": milestones,
            "risk_factors": template["risks"],
            "content_hash": "",
            "generated_at": _now(),
            "model": "trustcase-intake-v0-template",
        }
    else:
        budget = data.get("preferred_budget") or {"min": 5000, "max": 15000}
        result = {
            "intake_id": _gen_id("intk"),
            "project_name": f"自訂專案 — {input_text[:20]}",
            "project_type": "other",
            "description": f"此專案基於業主需求：「{input_text}」。\n\n建議透過 AI 對話進一步釐清需求細節。",
            "difficulty": "中等",
            "estimated_timeline": "2-4 個月",
            "required_skills": ["TypeScript", "React", "Node.js", "PostgreSQL", "Docker"],
            "budget_range": {"min": budget["min"], "max": budget["max"], "currency": "USD"},
            "user_stories": [
                {"title": "使用者認證", "story": "身為使用者，我想要註冊與登入，以便開始使用系統", "acceptance_criteria": ["支援 Email/密碼註冊", "支援第三方登入"]},
                {"title": "核心功能", "story": f"身為使用者，我想要使用核心功能，以便達成「{input_text[:30]}」的目標", "acceptance_criteria": ["核心流程可正常運作", "具備基本的錯誤處理"]},
                {"title": "管理後台", "story": "身為管理員，我想要管理後台，以便監控與維運系統", "acceptance_criteria": ["具備數據儀表板", "支援 CRUD 操作"]},
            ],
            "suggested_milestones": [
                {"title": "第一階段：需求確認與基礎建設", "description": "架構設計、環境建置、核心 API", "percentage": 35},
                {"title": "第二階段：功能開發", "description": "前後端功能實作與串接", "percentage": 40},
                {"title": "第三階段：測試與上線", "description": "測試、修正、部署", "percentage": 25},
            ],
            "risk_factors": ["需求尚未完全明確，可能導致範圍蔓延", "技術選型需進一步確認"],
            "content_hash": "",
            "generated_at": _now(),
            "model": "trustcase-intake-v0-generic",
        }

    hash_payload = json.dumps({
        "project_name": result["project_name"],
        "description": result["description"],
        "user_stories": result["user_stories"],
        "suggested_milestones": result["suggested_milestones"],
    }, sort_keys=True, ensure_ascii=False)
    result["content_hash"] = f"sha256:{hashlib.sha256(hash_payload.encode()).hexdigest()}"

    _intake_results[result["intake_id"]] = result

    await audit.log_action("intake", user_id, "project_intake_analyzed", {
        "intake_id": result["intake_id"],
        "input_length": len(input_text),
        "project_type": result["project_type"],
        "difficulty": result["difficulty"],
        "content_hash": result["content_hash"],
        "model": result["model"],
    })

    return result


async def get_by_id(intake_id: str) -> Optional[dict]:
    return _intake_results.get(intake_id)


# Test helpers
def _clear():
    _intake_results.clear()

def _get_all() -> list[dict]:
    return list(_intake_results.values())
