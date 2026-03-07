# -*- coding: utf-8 -*-
"""
Event Handlers (matches classmate's services.handlers pattern).
All event handler functions are registered in main.py lifespan.
"""
import logging
from supabase import Client
from core.db import get_supabase

logger = logging.getLogger(__name__)


async def milestone_released_handler(payload: dict) -> None:
    """
    Triggered when a milestone status changes to 'accepted' or 'released'.
    Updates the freelancer's stats.
    """
    freelancer_id = payload.get("freelancer_id")
    if not freelancer_id:
        logger.warning("[Handler] milestone_released_handler: missing freelancer_id")
        return

    try:
        from api.v1.utils_freelancer_stats import update_freelancer_stats

        supabase: Client = get_supabase()
        await update_freelancer_stats(supabase, freelancer_id)
        logger.info(f"[Handler] Updated stats for freelancer {freelancer_id}")
    except Exception as e:
        logger.error(f"[Handler] Failed to update stats for {freelancer_id}: {e}")
