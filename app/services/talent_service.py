"""
人才庫服務層 (Talent Service)
業務邏輯：查詢符合公開條件的人才列表與詳細資料
"""
from supabase import Client


async def get_talent_pool(supabase: Client, skip: int, limit: int) -> dict:
    """查詢公開人才列表"""
    response = (
        supabase.table("users")
        .select(
            """
            id,
            display_name,
            avatar_url,
            location,
            timezone,
            privacy_settings!inner(show_in_talent_pool),
            freelancer_stats(
                completed_projects,
                on_time_rate,
                first_pass_rate
            ),
            user_skills!user_skills_user_id_fkey(
                skills(name, category)
            ),
            service_settings(
                availability,
                hourly_rate_min,
                hourly_rate_max,
                project_budget_min
            )
            """
        )
        .eq("identity_type", "freelancer")
        .eq("privacy_settings.show_in_talent_pool", True)
        .is_("deleted_at", "null")
        .eq("is_active", True)
        .range(skip, skip + limit - 1)
        .execute()
    )

    result = []
    for user in response.data:
        ratings_resp = (
            supabase.table("user_ratings")
            .select("overall_rating")
            .eq("to_user_id", user["id"])
            .eq("is_public", True)
            .execute()
        )
        ratings = ratings_resp.data or []
        avg_rating = (
            round(sum(r["overall_rating"] for r in ratings) / len(ratings), 1)
            if ratings else None
        )
        user["average_rating"] = avg_rating
        user["total_reviews"] = len(ratings)
        result.append(user)

    return {
        "data": result,
        "total": len(result),
        "skip": skip,
        "limit": limit,
    }


async def get_talent_detail(supabase: Client, talent_id: str) -> dict | None:
    """查詢單一人才的詳細資料"""
    response = (
        supabase.table("users")
        .select(
            """
            id,
            display_name,
            avatar_url,
            bio,
            location,
            timezone,
            privacy_settings!inner(show_in_talent_pool),
            freelancer_stats(
                completed_projects,
                on_time_rate,
                first_pass_rate,
                total_projects,
                placement_count
            ),
            user_skills!user_skills_user_id_fkey(
                is_verified,
                skills(id, name, category)
            ),
            service_settings(
                availability,
                hourly_rate_min,
                hourly_rate_max,
                project_budget_min,
                accept_fixed_price,
                accept_hourly,
                accept_long_term,
                hours_per_week,
                experience_level
            ),
            user_portfolio_items(
                id,
                title,
                description,
                project_url,
                thumbnail_url,
                technologies,
                is_visible,
                order_index
            )
            """
        )
        .eq("id", talent_id)
        .eq("identity_type", "freelancer")
        .eq("privacy_settings.show_in_talent_pool", True)
        .is_("deleted_at", "null")
        .maybe_single()
        .execute()
    )

    if not response.data:
        return None

    data = response.data

    ratings_resp = (
        supabase.table("user_ratings")
        .select("overall_rating, quality_rating, communication_rating, comment, created_at")
        .eq("to_user_id", talent_id)
        .eq("is_public", True)
        .eq("is_flagged", False)
        .order("created_at", desc=True)
        .limit(10)
        .execute()
    )
    ratings = ratings_resp.data or []
    data["average_rating"] = (
        round(sum(r["overall_rating"] for r in ratings) / len(ratings), 1)
        if ratings else None
    )
    data["total_reviews"] = len(ratings)
    data["recent_ratings"] = ratings

    data["user_portfolio_items"] = sorted(
        [p for p in (data.get("user_portfolio_items") or []) if p.get("is_visible")],
        key=lambda x: x.get("order_index") or 0,
    )

    return data
