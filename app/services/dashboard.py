# ============================================================
# TrustCase API - Dashboard Service
# 彙總查詢：待辦清單、進行中案件、最近活動
# ============================================================

import logging
from typing import Dict, List, Optional

from core.database import supabase, is_connected, get_supabase_admin

logger = logging.getLogger(__name__)


def _db() -> bool:
    return is_connected()


async def get_dashboard(user_id: str, role: str) -> dict:
    """
    一次查詢回傳 Dashboard 所需的所有資料。
    role: "client" | "freelancer" | "hybrid"
    """
    is_client = role in ("client", "hybrid")
    is_freelancer = role in ("freelancer", "hybrid")

    # 1. 查出使用者相關的專案
    client_projects: List[dict] = []
    freelancer_projects: List[dict] = []

    if is_client:
        resp = supabase.table("projects").select("id, title, status, freelancer_id, total_amount") \
            .eq("client_id", user_id) \
            .in_("status", ["published", "negotiating", "active", "pending_completion"]) \
            .order("created_at", desc=True).execute()
        client_projects = resp.data or []

    if is_freelancer:
        # (a) 已指派為接案者的專案（active 以後）
        resp = supabase.table("projects").select("id, title, status, client_id, total_amount") \
            .eq("freelancer_id", user_id) \
            .in_("status", ["active", "pending_completion"]) \
            .order("created_at", desc=True).execute()
        freelancer_projects = resp.data or []

        # (b) 透過 quotes 反查：接案者有投標的專案（尚未指派 freelancer_id 的階段）
        quote_resp = supabase.table("quotes").select("project_id") \
            .eq("freelancer_id", user_id) \
            .in_("status", ["submitted", "viewed", "shortlisted"]) \
            .execute()
        quoted_project_ids = list({q["project_id"] for q in (quote_resp.data or [])})
        # 排除已在 freelancer_projects 中的
        existing_ids = {p["id"] for p in freelancer_projects}
        new_ids = [pid for pid in quoted_project_ids if pid not in existing_ids]
        if new_ids:
            resp2 = supabase.table("projects").select("id, title, status, client_id, total_amount") \
                .in_("id", new_ids) \
                .in_("status", ["published", "negotiating", "active", "pending_completion"]) \
                .order("created_at", desc=True).execute()
            freelancer_projects += (resp2.data or [])

    all_project_ids = list({p["id"] for p in client_projects + freelancer_projects})

    # 2. 批次查里程碑
    milestones: List[dict] = []
    if all_project_ids:
        resp = supabase.table("milestones") \
            .select("id, project_id, title, amount, status, due_date, seq") \
            .in_("project_id", all_project_ids) \
            .order("seq", desc=False).execute()
        milestones = resp.data or []

    ms_by_project: Dict[str, List[dict]] = {}
    for ms in milestones:
        ms_by_project.setdefault(ms["project_id"], []).append(ms)

    # 3. 批次查報價（業主視角：配對中/談判中的專案）
    pending_quotes: List[dict] = []
    if is_client:
        matching_ids = [p["id"] for p in client_projects if p["status"] in ("published", "negotiating")]
        if matching_ids:
            resp = supabase.table("quotes") \
                .select("id, project_id, status") \
                .in_("project_id", matching_ids) \
                .in_("status", ["submitted", "viewed"]) \
                .execute()
            pending_quotes = resp.data or []

    # 4. 批次查合約（待簽署的）
    pending_contracts: List[dict] = []
    if all_project_ids:
        resp = supabase.table("contracts") \
            .select("id, project_id, status") \
            .in_("project_id", all_project_ids) \
            .in_("status", ["draft", "pending_signature"]) \
            .execute()
        pending_contracts = resp.data or []

    # 5. 查最近活動（audit_logs）
    recent_activity: List[dict] = []
    if all_project_ids:
        try:
            resp = get_supabase_admin().table("audit_logs") \
                .select("id, project_id, action, created_at, details") \
                .in_("project_id", all_project_ids) \
                .order("created_at", desc=True) \
                .limit(10).execute()
            recent_activity = resp.data or []
        except Exception as e:
            logger.warning(f"[Dashboard] audit_logs query failed: {e}")

    # ── 組裝 todos ──────────────────────────────────────────
    project_title_map = {p["id"]: p["title"] for p in client_projects + freelancer_projects}

    todos: Dict[str, list] = {
        "pending_quotes": [],
        "pending_approvals": [],
        "pending_releases": [],
        "pending_contracts": [],
        "pending_deliveries": [],
        "pending_payments": [],
    }

    # 業主：待回覆投標（按專案分組）
    if is_client:
        quote_count_by_project: Dict[str, int] = {}
        for q in pending_quotes:
            quote_count_by_project[q["project_id"]] = quote_count_by_project.get(q["project_id"], 0) + 1
        for pid, count in quote_count_by_project.items():
            todos["pending_quotes"].append({
                "project_id": pid,
                "project_title": project_title_map.get(pid, ""),
                "count": count,
            })

    # 業主/接案者：里程碑相關待辦
    client_project_ids = {p["id"] for p in client_projects}
    freelancer_project_ids = {p["id"] for p in freelancer_projects}

    for ms in milestones:
        pid = ms["project_id"]
        item = {
            "project_id": pid,
            "project_title": project_title_map.get(pid, ""),
            "milestone_id": ms["id"],
            "milestone_title": ms["title"],
            "amount": ms.get("amount"),
            "due_date": ms.get("due_date"),
        }

        # 業主待辦
        if pid in client_project_ids:
            if ms["status"] == "submitted":
                todos["pending_approvals"].append(item)
            elif ms["status"] == "accepted":
                todos["pending_releases"].append(item)

        # 接案者待辦
        if pid in freelancer_project_ids:
            if ms["status"] in ("funded", "in_progress", "revision_requested"):
                todos["pending_deliveries"].append(item)
            elif ms["status"] == "accepted":
                todos["pending_payments"].append(item)

    # 合約待簽
    for c in pending_contracts:
        todos["pending_contracts"].append({
            "project_id": c["project_id"],
            "project_title": project_title_map.get(c["project_id"], ""),
            "contract_id": c["id"],
            "status": c["status"],
        })

    # ── 組裝 active_projects ────────────────────────────────
    # 業主：published/negotiating/active/pending_completion 都顯示
    # 接案者：有投標的 negotiating + 已指派的 active/pending_completion
    active_statuses = {"active", "pending_completion", "negotiating", "published"}
    active_projects_raw = [
        p for p in (client_projects + freelancer_projects)
        if p["status"] in active_statuses
    ]
    # 去重
    seen_ids = set()
    active_projects_unique = []
    for p in active_projects_raw:
        if p["id"] not in seen_ids:
            seen_ids.add(p["id"])
            active_projects_unique.append(p)

    active_projects = []
    for p in active_projects_unique:
        ms_list = ms_by_project.get(p["id"], [])
        total_ms = len(ms_list)
        completed_ms = len([m for m in ms_list if m["status"] in ("released", "paid")])
        progress = round(completed_ms / total_ms * 100) if total_ms > 0 else 0

        # 當前進行中的里程碑
        current_ms = next(
            (m for m in ms_list if m["status"] in ("funded", "in_progress", "submitted", "revision_requested")),
            None
        )

        # 最近截止日
        upcoming_deadlines = [
            m["due_date"] for m in ms_list
            if m.get("due_date") and m["status"] not in ("released", "paid", "cancelled")
        ]
        next_deadline = min(upcoming_deadlines) if upcoming_deadlines else None

        active_projects.append({
            "id": p["id"],
            "title": p["title"],
            "status": p["status"],
            "total_amount": p.get("total_amount"),
            "total_milestones": total_ms,
            "completed_milestones": completed_ms,
            "progress": progress,
            "current_milestone_title": current_ms["title"] if current_ms else None,
            "next_deadline": next_deadline,
        })

    # ── 組裝 recent_activity ────────────────────────────────
    activity_list = []
    for log in recent_activity:
        activity_list.append({
            "id": log.get("id"),
            "project_id": log.get("project_id"),
            "project_title": project_title_map.get(log.get("project_id"), ""),
            "action": log.get("action"),
            "created_at": log.get("created_at"),
            "payload": log.get("details"),
        })

    # ── 計算 todo_count ─────────────────────────────────────
    todo_count = sum(
        len(items) if key != "pending_quotes" else sum(q["count"] for q in items)
        for key, items in todos.items()
    )

    return {
        "todo_count": todo_count,
        "todos": todos,
        "active_projects": active_projects,
        "recent_activity": activity_list,
    }
