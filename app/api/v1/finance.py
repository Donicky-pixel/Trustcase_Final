# ============================================================
# TrustCase API - Finance Routes (金流總覽)
# 提供前端 Overview 頁面所需的統計、託管狀態、交易紀錄
# ============================================================

import logging
from collections import defaultdict
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query

from api.v1.deps import get_current_user
from core.database import supabase, is_connected

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Finance"])


def _db() -> bool:
    return is_connected()


_empty_stats = {
    "escrow_balance": 0,
    "pending_release": 0,
    "pending_milestones": 0,
    "monthly_spent": 0,
    "available_balance": 0,
    "pending_receive": 0,
    "monthly_income": 0,
}


@router.get("/users/me/finance/summary")
async def get_finance_summary(current_user: dict = Depends(get_current_user)):
    """
    金流總覽：統計數據 + 託管狀態表 (按專案分組的里程碑)
    """
    user_id = current_user["id"]

    if not _db():
        return {"stats": {**_empty_stats}, "escrow_projects": []}

    # 1. 查使用者角色 (profiles 表)
    try:
        profile_resp = supabase.table("profiles").select("role").eq("user_id", user_id).execute()
        role = (profile_resp.data[0]["role"] if profile_resp.data else "client")
    except Exception:
        role = "client"

    # 2. 查使用者相關的專案
    try:
        if role == "client":
            proj_resp = supabase.table("projects").select("id, title").eq("owner_id", user_id).execute()
        else:
            quote_resp = supabase.table("quotes").select("project_id").eq("freelancer_id", user_id).execute()
            project_ids = list(set(q["project_id"] for q in (quote_resp.data or [])))
            if project_ids:
                proj_resp = supabase.table("projects").select("id, title").in_("id", project_ids).execute()
            else:
                proj_resp = type("R", (), {"data": []})()
    except Exception as e:
        logger.warning(f"[Finance] project query failed: {e}")
        return {"stats": {**_empty_stats}, "escrow_projects": []}

    projects = proj_resp.data or []
    project_ids = [p["id"] for p in projects]
    project_map = {p["id"]: p["title"] for p in projects}

    # 3. 查所有相關里程碑
    escrow_projects = []
    total_pending = 0
    pending_ms_count = 0

    if project_ids:
        try:
            ms_resp = supabase.table("milestones").select("id, project_id, title, amount, status, seq") \
                .in_("project_id", project_ids).order("seq").execute()
            milestones = ms_resp.data or []
        except Exception as e:
            logger.warning(f"[Finance] milestones query failed: {e}")
            milestones = []

        # 查 escrow_transactions 的狀態
        ms_ids = [m["id"] for m in milestones]
        escrow_map = {}
        if ms_ids:
            try:
                esc_resp = supabase.table("escrow_transactions").select("milestone_id, status, amount") \
                    .in_("milestone_id", ms_ids).execute()
                for e in (esc_resp.data or []):
                    escrow_map[e["milestone_id"]] = e
            except Exception:
                pass

        # 按專案分組
        grouped = defaultdict(list)
        for m in milestones:
            grouped[m["project_id"]].append(m)

        for pid, ms_list in grouped.items():
            proj_total = 0
            proj_released = 0
            proj_pending = 0
            ms_items = []
            for m in ms_list:
                amount = float(m.get("amount") or 0)
                proj_total += amount

                esc = escrow_map.get(m["id"])
                if esc and esc["status"] == "released":
                    proj_released += amount
                elif m["status"] in ("pending", "funded", "in_progress", "submitted", "revision_requested"):
                    proj_pending += amount
                    if m["status"] in ("submitted", "in_progress"):
                        pending_ms_count += 1

                ui_status = _map_ms_status(m["status"])
                ms_items.append({
                    "id": m["id"],
                    "title": m["title"],
                    "amount": amount,
                    "status": ui_status,
                })

            total_pending += proj_pending

            escrow_projects.append({
                "projectId": pid,
                "projectTitle": project_map.get(pid, "未知專案"),
                "totalAmount": proj_total,
                "releasedAmount": proj_released,
                "pendingAmount": proj_pending,
                "milestones": ms_items,
            })

    # 4. 查 escrow balance (from escrow_transactions)
    try:
        bal_resp = supabase.table("escrow_transactions").select("amount, status, freelancer_payout").execute()
        balance_funded = sum(float(t["amount"]) for t in (bal_resp.data or []) if t["status"] == "funded")
        available_balance = sum(float(t.get("freelancer_payout") or 0) for t in (bal_resp.data or []) if t["status"] == "released")
        monthly_released = sum(float(t["amount"]) for t in (bal_resp.data or []) if t["status"] == "released")
    except Exception:
        balance_funded = 0
        available_balance = 0
        monthly_released = 0

    stats = {
        "escrow_balance": balance_funded,
        "pending_release": total_pending,
        "pending_milestones": pending_ms_count,
        "monthly_spent": monthly_released,
        "available_balance": available_balance,
        "pending_receive": total_pending,
        "monthly_income": available_balance,
    }

    return {
        "stats": stats,
        "escrow_projects": escrow_projects,
    }


@router.get("/users/me/transactions")
async def get_my_transactions(
    limit: int = Query(default=20, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    """
    查詢我的交易紀錄
    使用 escrow_transactions 合成交易紀錄 (transactions 表尚未建立)
    """
    user_id = current_user["id"]

    if not _db():
        return []

    # 從 escrow_transactions join milestones → projects 建立交易紀錄
    try:
        resp = supabase.table("escrow_transactions") \
            .select("id, milestone_id, amount, freelancer_payout, total_platform_fee, status, currency, created_at, funded_at, released_at, refunded_at") \
            .order("created_at", desc=True) \
            .range(offset, offset + limit - 1) \
            .execute()
        rows = resp.data or []
    except Exception as e:
        logger.warning(f"[Finance] escrow_transactions query failed: {e}")
        return []

    # Enrich with milestone/project info
    ms_ids = list(set(r["milestone_id"] for r in rows if r.get("milestone_id")))
    ms_map = {}
    if ms_ids:
        try:
            ms_resp = supabase.table("milestones").select("id, title, project_id").in_("id", ms_ids).execute()
            for m in (ms_resp.data or []):
                ms_map[m["id"]] = m
        except Exception:
            pass

    proj_ids = list(set(m.get("project_id", "") for m in ms_map.values() if m.get("project_id")))
    proj_map = {}
    if proj_ids:
        try:
            proj_resp = supabase.table("projects").select("id, title").in_("id", proj_ids).execute()
            for p in (proj_resp.data or []):
                proj_map[p["id"]] = p["title"]
        except Exception:
            pass

    transactions = []
    for r in rows:
        ms = ms_map.get(r.get("milestone_id", ""), {})
        proj_title = proj_map.get(ms.get("project_id", ""), "")

        # Determine transaction type based on status
        tx_type = "escrow"
        if r["status"] == "released":
            tx_type = "release"
        elif r["status"] == "refunded":
            tx_type = "refund"
        elif r["status"] == "funded":
            tx_type = "deposit"

        transactions.append({
            "id": r["id"],
            "transaction_number": f"TXN-{r['id'][:8]}",
            "user_id": user_id,
            "type": tx_type,
            "amount": float(r["amount"]),
            "fee": float(r.get("total_platform_fee") or 0),
            "net_amount": float(r.get("freelancer_payout") or r["amount"]),
            "status": "completed" if r["status"] in ("funded", "released", "refunded") else "pending",
            "description": f"{proj_title} {ms.get('title', '')}".strip() or None,
            "related_project_id": ms.get("project_id"),
            "related_milestone_id": r.get("milestone_id"),
            "counterparty_id": None,
            "counterparty_name": None,
            "payment_method_id": None,
            "metadata": None,
            "created_at": r["created_at"],
            "completed_at": r.get("funded_at") or r.get("released_at") or r.get("refunded_at"),
        })

    return transactions


def _map_ms_status(status: str) -> str:
    """Map backend milestone status to frontend UI status"""
    mapping = {
        "pending": "pending",
        "funded": "in_progress",
        "in_progress": "in_progress",
        "submitted": "delivered",
        "revision_requested": "in_progress",
        "accepted": "approved",
        "released": "paid",
        "disputed": "in_progress",
        "cancelled": "pending",
    }
    return mapping.get(status, "pending")
