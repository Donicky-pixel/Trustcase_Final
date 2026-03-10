from fastapi import APIRouter, HTTPException, Depends
from supabase import Client
from typing import Dict, Any
from api.deps import get_db, resolve_user_id
from services import community_service

router = APIRouter()


@router.get("/mbti/questions")
async def get_mbti_questions(supabase: Client = Depends(get_db)):
    """獲取 MBTI 測驗的所有題目"""
    try:
        return await community_service.get_mbti_questions(supabase)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/mbti/results/{user_id}")
async def get_mbti_result(user_id: str, supabase: Client = Depends(get_db)):
    """獲取使用者的 MBTI 測驗結果"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await community_service.get_mbti_result(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/mbti/progress/{user_id}")
async def get_mbti_progress(user_id: str, supabase: Client = Depends(get_db)):
    """獲取使用者正在進行中的 MBTI 測驗進度"""
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await community_service.get_mbti_progress(supabase, actual_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mbti/progress")
async def save_mbti_progress(payload: Dict[str, Any], supabase: Client = Depends(get_db)):
    """儲存或建立使用者的 MBTI 測驗進度"""
    user_id = payload.get("user_id")
    answers = payload.get("answers", {})
    current_question = payload.get("current_question", 1)
    if not user_id:
        raise HTTPException(status_code=400, detail="User ID is required")
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await community_service.save_mbti_progress(supabase, actual_id, answers, current_question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mbti/submit")
async def submit_mbti_result(payload: Dict[str, Any], supabase: Client = Depends(get_db)):
    """提交並儲存 MBTI 結果，並刪除暫存進度"""
    user_id = payload.get("user_id")
    mbti_type = payload.get("mbti_type")
    scores = payload.get("scores", {})
    if not user_id or not mbti_type:
        raise HTTPException(status_code=400, detail="Missing user_id or mbti_type")
    try:
        actual_id = await resolve_user_id(user_id, supabase)
        return await community_service.submit_mbti_result(supabase, actual_id, mbti_type, scores)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/learning")
async def get_learning_resources(supabase: Client = Depends(get_db)):
    """獲取已發布的學習資源"""
    try:
        return await community_service.get_learning_resources(supabase)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/knowledge")
async def get_knowledge_articles(supabase: Client = Depends(get_db)):
    """獲取已發布的知識庫文章"""
    try:
        return await community_service.get_knowledge_articles(supabase)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
