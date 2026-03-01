# ============================================================
# TrustCase API - SpecService
# 對應: TrustCase_Module_Specification.md §模組 3
# 對應 BDD: epic_spec.feature
# Phase 0: Mock AI  |  Phase 1: OpenAI/Claude API
# ============================================================

import uuid
import hashlib
import json
from datetime import datetime, timezone
from typing import Optional

from core.errors import NotFoundError, ForbiddenError, StateConflictError, MissingParameterError
from services import audit


_specs: dict[str, dict] = {}
_projects: dict[str, dict] = {}


def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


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
    if not data.get("description"):
        raise MissingParameterError("description")

    project = _projects.get(project_id)
    if project and project["client_id"] != user_id:
        raise ForbiddenError("Only the project client can generate specs")

    # Phase 0: Mock AI generation
    user_stories = [
        {
            "id": "US-001",
            "title": "使用者註冊",
            "description": "As a visitor, I want to register an account so that I can use the platform",
            "acceptance_criteria": [
                "Given I am on the registration page, When I fill in valid details, Then my account is created",
                "Given I enter an existing email, When I submit, Then I see an error message",
            ],
            "estimated_hours": 8,
        },
        {
            "id": "US-002",
            "title": "使用者登入",
            "description": "As a registered user, I want to log in so that I can access my dashboard",
            "acceptance_criteria": [
                "Given I have a valid account, When I enter correct credentials, Then I am redirected to dashboard",
            ],
            "estimated_hours": 4,
        },
        {
            "id": "US-003",
            "title": "專案建立",
            "description": "As a client, I want to create a project so that I can start the delivery process",
            "acceptance_criteria": [
                "Given I am logged in as a client, When I fill in project details, Then the project is created in draft status",
            ],
            "estimated_hours": 12,
        },
    ]

    total_hours = sum(s["estimated_hours"] for s in user_stories)
    budget = data.get("budget_range") or {"min": total_hours * 30, "max": total_hours * 50}

    spec_json = {
        "user_stories": user_stories,
        "total_estimated_hours": total_hours,
        "suggested_budget_range": budget,
    }

    spec_str = json.dumps(spec_json, sort_keys=True, ensure_ascii=False)
    content_hash = f"sha256:{hashlib.sha256(spec_str.encode()).hexdigest()}"

    existing = [s for s in _specs.values() if s["project_id"] == project_id]

    spec = {
        "id": _gen_id("spec"),
        "project_id": project_id,
        "description": data["description"],
        "spec_json": spec_json,
        "content_hash": content_hash,
        "status": "draft",
        "version": len(existing) + 1,
        "created_at": _now(),
        "confirmed_at": None,
    }

    _specs[spec["id"]] = spec

    await audit.log_action(project_id or "none", user_id, "spec_generated", {
        "spec_id": spec["id"],
        "content_hash": content_hash,
        "total_estimated_hours": total_hours,
        "version": spec["version"],
    })

    return spec


async def confirm(spec_id: str, user_id: str) -> dict:
    spec = _specs.get(spec_id)
    if not spec:
        raise NotFoundError("Specification")
    if spec["status"] != "draft":
        raise StateConflictError(f"Spec is already '{spec['status']}'")

    spec["status"] = "confirmed"
    spec["confirmed_at"] = _now()

    await audit.log_action(spec["project_id"] or "none", user_id, "spec_confirmed", {
        "spec_id": spec["id"],
        "content_hash": spec["content_hash"],
    })

    return spec


async def get_by_id(spec_id: str) -> Optional[dict]:
    return _specs.get(spec_id)


async def get_by_project(project_id: str) -> list[dict]:
    items = [s for s in _specs.values() if s["project_id"] == project_id]
    items.sort(key=lambda x: x["version"], reverse=True)
    return items


async def chat(user_id: str, data: dict) -> dict:
    """AI 需求對話 — Phase 0: 關鍵字分類回覆"""
    if not data.get("message"):
        raise MissingParameterError("message")

    msg = data["message"].lower()

    if any(kw in msg for kw in ["登入", "login", "認證"]):
        reply = "了解，您需要使用者認證功能。建議包含：\n1. Email/密碼註冊與登入\n2. OAuth 社交登入\n3. 忘記密碼流程\n4. JWT Token 管理\n\n請問是否需要 Two-Factor Authentication (2FA)？"
        suggestions = ["需要 2FA", "不需要 2FA，先做基本登入", "還需要角色權限管理"]
    elif any(kw in msg for kw in ["付款", "payment", "金流"]):
        reply = "付款功能是核心模組。建議方案：\n1. 藍新金流信用卡\n2. ATM 虛擬帳號\n3. 里程碑制付款\n\n您的目標市場是台灣還是國際？"
        suggestions = ["台灣為主", "國際市場", "兩者都要"]
    elif any(kw in msg for kw in ["預算", "budget", "多少錢"]):
        reply = "根據目前的需求描述，初步估算：\n- 基礎功能：40-60 工時 (約 NT$60,000-90,000)\n- 含 AI 功能：80-120 工時 (約 NT$120,000-180,000)\n\n建議先確定核心功能範圍。"
        suggestions = ["先做核心功能就好", "我想要完整版", "有哪些可以省的"]
    else:
        reply = f"收到您的需求：「{data['message'][:100]}」\n\n為了生成精確的規格書，我需要確認：\n1. 目標用戶是誰？\n2. 預期的 MVP 上線時間？\n3. 有沒有參考的產品？"
        suggestions = ["這是 B2C 產品", "這是 B2B 平台", "這是內部系統"]

    return {"reply": reply, "suggestions": suggestions}


async def estimate(user_id: str, data: dict) -> dict:
    """AI 報價估算"""
    if not data.get("spec_id") and not data.get("description"):
        raise MissingParameterError("spec_id or description is required")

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
                "description": story["description"],
            })
            total_hours += story["estimated_hours"]
        breakdown.append({"category": "測試與 QA", "hours": round(total_hours * 0.2), "description": "單元/整合/E2E 測試"})
        breakdown.append({"category": "專案管理", "hours": round(total_hours * 0.1), "description": "溝通協調"})
        breakdown.append({"category": "風險緩衝", "hours": round(total_hours * 0.15), "description": "未預期問題"})
        total_hours = sum(b["hours"] for b in breakdown)
    else:
        desc_len = len(data.get("description", ""))
        base = max(20, round(desc_len / 10))
        breakdown = [
            {"category": "功能開發", "hours": base, "description": "根據需求描述估算"},
            {"category": "前端 UI", "hours": round(base * 0.6), "description": "頁面設計與實作"},
            {"category": "後端 API", "hours": round(base * 0.4), "description": "API 開發與資料庫"},
            {"category": "測試與 QA", "hours": round(base * 0.2), "description": "測試覆蓋"},
        ]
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
        "confidence": 0.8 if data.get("spec_id") else 0.5,
        "breakdown": breakdown,
    }


# Test helpers
def _seed_project(proj: dict):
    _projects[proj["id"]] = proj

def _clear():
    _specs.clear()
    _projects.clear()
