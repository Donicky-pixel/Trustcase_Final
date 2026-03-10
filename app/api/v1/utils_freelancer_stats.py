    # src/trustcase_api/utils/  
from supabase import Client


async def update_freelancer_stats(supabase: Client, freelancer_id: str) -> None:
    """
    重新計算並更新指定 freelancer 的 stats。
    在 milestone 狀態變更為 accepted 或 released 時呼叫。
    """

    # 1. 取得該 freelancer 所有已完成的 milestones
    #    透過 projects 表找到 freelancer_id 對應的所有 milestone
    milestones_resp = (
        supabase.table("milestones")
        .select(
            """
            id,
            status,
            due_date,
            accepted_at,
            revision_count,
            project:projects!inner(freelancer_id)
            """
        )
        .eq("projects.freelancer_id", freelancer_id)
        .in_("status", ["accepted", "released"])
        .execute()
    )
    milestones = milestones_resp.data or []

    total = len(milestones)

    if total == 0:
        # 沒有完成的里程碑，寫入全 0
        supabase.table("freelancer_stats").upsert(
            {
                "user_id": freelancer_id,
                "total_milestones": 0,
                "on_time_milestones": 0,
                "first_pass_milestones": 0,
                "rework_milestones": 0,
                # on_time_rate / first_pass_rate 由 DB trigger 自動算
            },
            on_conflict="user_id",
        ).execute()
        return

    # 2. 計算各項數據
    on_time = 0
    first_pass = 0
    rework = 0

    for m in milestones:
        accepted_at = m.get("accepted_at")
        due_date = m.get("due_date")
        revision_count = m.get("revision_count") or 0

        # 準時：accepted_at 存在且 <= due_date
        if accepted_at and due_date:
            # 只比較日期部分
            accepted_date = accepted_at[:10]  # "2026-01-15T..." → "2026-01-15"
            if accepted_date <= due_date:
                on_time += 1

        # 一次通過：沒有任何修改要求
        if revision_count == 0:
            first_pass += 1
        else:
            rework += 1

    # 3. 更新 freelancer_stats（upsert 如果不存在就新增）
    supabase.table("freelancer_stats").upsert(
        {
            "user_id": freelancer_id,
            "total_milestones": total,
            "on_time_milestones": on_time,
            "first_pass_milestones": first_pass,
            "rework_milestones": rework,
            # completed_projects 另外算
        },
        on_conflict="user_id",
    ).execute()

    # 4. 順便更新 completed_projects 數量
    completed_projects_resp = (
        supabase.table("projects")
        .select("id", count="exact")
        .eq("freelancer_id", freelancer_id)
        .eq("status", "completed")
        .execute()
    )
    completed_count = completed_projects_resp.count or 0

    supabase.table("freelancer_stats").upsert(
        {
            "user_id": freelancer_id,
            "completed_projects": completed_count,
        },
        on_conflict="user_id",
    ).execute()