"""
社群服務層 (Community Service)
業務邏輯：MBTI 測驗、學習資源、知識庫文章
"""
from supabase import Client
from fastapi import HTTPException
from typing import Dict, Any


async def get_mbti_questions(supabase: Client) -> dict:
    """查詢所有 MBTI 題目"""
    response = supabase.table("mbti_questions").select("*").order("question_number").execute()
    return {"data": response.data}


async def get_mbti_result(supabase: Client, actual_id: str) -> dict:
    """查詢使用者最新的 MBTI 結果"""
    response = (
        supabase.table("mbti_results")
        .select("mbti_type")
        .eq("user_id", actual_id)
        .order("completed_at", desc=True)
        .limit(1)
        .execute()
    )
    data = response.data[0] if response.data else None
    return {"data": data}


async def get_mbti_progress(supabase: Client, actual_id: str) -> dict:
    """查詢使用者的 MBTI 進度"""
    response = supabase.table("mbti_progress").select("*").eq("user_id", actual_id).execute()
    data = response.data[0] if response.data else None
    return {"data": data}


async def save_mbti_progress(supabase: Client, actual_id: str, answers: dict, current_question: int) -> dict:
    """儲存 MBTI 測驗進度"""
    existing = supabase.table("mbti_progress").select("id").eq("user_id", actual_id).execute()
    upsert_data = {"user_id": actual_id, "answers": answers, "current_question": current_question}
    if existing.data:
        upsert_data["id"] = existing.data[0]["id"]
    response = supabase.table("mbti_progress").upsert(upsert_data).execute()
    return {"data": response.data, "message": "Progress saved successfully"}


async def submit_mbti_result(supabase: Client, actual_id: str, mbti_type: str, scores: Dict[str, Any]) -> dict:
    """提交 MBTI 結果並刪除暫存進度"""
    result_data = {
        "user_id": actual_id,
        "mbti_type": mbti_type,
        "e_score": scores.get("E", 0),
        "i_score": scores.get("I", 0),
        "s_score": scores.get("S", 0),
        "n_score": scores.get("N", 0),
        "t_score": scores.get("T", 0),
        "f_score": scores.get("F", 0),
        "j_score": scores.get("J", 0),
        "p_score": scores.get("P", 0),
    }
    supabase.table("mbti_results").insert(result_data).execute()
    supabase.table("mbti_progress").delete().eq("user_id", actual_id).execute()
    return {"message": "Test completed successfully", "mbti_type": mbti_type}


async def get_learning_resources(supabase: Client) -> dict:
    """查詢已發布的學習資源"""
    response = (
        supabase.table("learning_resources")
        .select("*")
        .eq("is_published", True)
        .order("order_index")
        .order("created_at", desc=True)
        .execute()
    )
    return {"data": response.data}


async def get_knowledge_articles(supabase: Client) -> dict:
    """查詢已發布的知識庫文章"""
    response = (
        supabase.table("knowledge_articles")
        .select("*")
        .eq("is_published", True)
        .order("order_index")
        .order("created_at", desc=True)
        .execute()
    )
    return {"data": response.data}
