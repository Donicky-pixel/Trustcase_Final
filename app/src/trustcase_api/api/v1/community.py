from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from typing import Dict, Any, Optional
from src.trustcase_api.api.deps import get_db

router = APIRouter()

# ====================
# MBTI Endpoints
# ====================

@router.get("/mbti/questions")
async def get_mbti_questions(supabase: Client = Depends(get_db)):
    """獲取 MBTI 測驗的所有題目"""
    try:
        response = (
            supabase.table("mbti_questions")
            .select("*")
            .order("question_number")
            .execute()
        )
        return {"data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/mbti/results/{user_id}")
async def get_mbti_result(user_id: str, supabase: Client = Depends(get_db)):
    """獲取使用者的 MBTI 測驗結果"""
    try:
        response = (
            supabase.table("mbti_results")
            .select("mbti_type")
            .eq("user_id", user_id)
            .order("completed_at", desc=True)
            .limit(1)
            .execute()
        )
        data = response.data[0] if response.data else None
        return {"data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/mbti/progress/{user_id}")
async def get_mbti_progress(user_id: str, supabase: Client = Depends(get_db)):
    """獲取使用者正在進行中的 MBTI 測驗進度"""
    try:
        response = (
            supabase.table("mbti_progress")
            .select("*")
            .eq("user_id", user_id)
            .execute()
        )
        data = response.data[0] if response.data else None
        return {"data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mbti/progress")
async def save_mbti_progress(
    payload: Dict[str, Any], 
    supabase: Client = Depends(get_db)
):
    """儲存或建立使用者的 MBTI 測驗進度"""
    user_id = payload.get("user_id")
    answers = payload.get("answers", {})
    current_question = payload.get("current_question", 1)

    if not user_id:
        raise HTTPException(status_code=400, detail="User ID is required")
        
    try:
        # FastAPI / Supabase-py upsert doesn't perfectly match JS upsert if unique constraint is just user_id without id provided.
        # We first try to fetch existing mapping
        existing = supabase.table("mbti_progress").select("id").eq("user_id", user_id).execute()
        upsert_data = {
            "user_id": user_id,
            "answers": answers,
            "current_question": current_question
        }
        if existing.data:
            upsert_data["id"] = existing.data[0]["id"]
            
        response = supabase.table("mbti_progress").upsert(upsert_data).execute()
        return {"data": response.data, "message": "Progress saved successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mbti/submit")
async def submit_mbti_result(
    payload: Dict[str, Any],
    supabase: Client = Depends(get_db)
):
    """提交並儲存 MBTI 結果，並刪除暫存進度"""
    user_id = payload.get("user_id")
    mbti_type = payload.get("mbti_type")
    scores = payload.get("scores", {})

    if not user_id or not mbti_type:
        raise HTTPException(status_code=400, detail="Missing user_id or mbti_type")

    try:
        # 儲存最終結果
        result_data = {
            "user_id": user_id,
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

        # 清除進度
        supabase.table("mbti_progress").delete().eq("user_id", user_id).execute()

        return {"message": "Test completed successfully", "mbti_type": mbti_type}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ====================
# Learning Resources & Knowledge Endpoints
# ====================

@router.get("/learning")
async def get_learning_resources(supabase: Client = Depends(get_db)):
    """獲取已發布的學習資源"""
    try:
        response = (
            supabase.table("learning_resources")
            .select("*")
            .eq("is_published", True)
            .order("order_index")
            .order("created_at", desc=True)
            .execute()
        )
        return {"data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/knowledge")
async def get_knowledge_articles(supabase: Client = Depends(get_db)):
    """獲取已發布的知識庫文章"""
    try:
        response = (
            supabase.table("knowledge_articles")
            .select("*")
            .eq("is_published", True)
            .order("order_index")
            .order("created_at", desc=True)
            .execute()
        )
        return {"data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
