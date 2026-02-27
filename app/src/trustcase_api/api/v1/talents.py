from fastapi import APIRouter, HTTPException, Query, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db

router = APIRouter()


@router.get("")
async def get_talent_pool(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, le=100),
    supabase: Client = Depends(get_db),
):
    try:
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

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{talent_id}")
async def get_talent_detail(
    talent_id: str,
    supabase: Client = Depends(get_db),
):
    try:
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
            .single()
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Talent not found")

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

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))