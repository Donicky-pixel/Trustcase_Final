"""
平面設計專案價格預測 API
使用 graphic_design_model.pkl 提供即時價格預測服務
"""

import os
import re
import pickle
import numpy as np
import pandas as pd
from collections import Counter

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from scipy.sparse import csr_matrix

# ============================================================
# 全域變數（延遲載入）
# ============================================================
model_bundle = None
sbert_model = None

BASE = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE, '..', '..', 'ml_model', 'graphic_design_model.pkl')


def _ensure_models_loaded():
    """延遲載入模型與 SBERT（首次呼叫時觸發）"""
    global model_bundle, sbert_model
    if model_bundle is not None and sbert_model is not None:
        return

    with open(MODEL_PATH, 'rb') as f:
        model_bundle = pickle.load(f)

    from sentence_transformers import SentenceTransformer
    sbert_model = SentenceTransformer(model_bundle['sbert_model_name'])


router = APIRouter()


# ============================================================
# Request / Response Schema
# ============================================================

class PredictRequest(BaseModel):
    title: str = Field(..., description="專案標題", examples=["Design a modern logo for tech startup"])
    description: str = Field(..., description="專案描述", examples=["I need a minimalist logo design for my tech startup. Should include business card design and letterhead. Need source files in AI and PSD format."])
    skills: list[str] = Field(default=[], description="技能標籤列表", examples=[["Logo Design", "Adobe Illustrator", "Brand Identity"]])
    currency: str = Field(default="USD", description="幣別（影響市場判斷）", examples=["USD"])

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "title": "Design a modern logo for tech startup",
                    "description": "I need a minimalist logo design for my tech startup. Should include business card design and letterhead. Need source files in AI and PSD format.",
                    "skills": ["Logo Design", "Adobe Illustrator", "Brand Identity"],
                    "currency": "USD"
                }
            ]
        }
    }


class PredictResponse(BaseModel):
    predicted_price_usd: float = Field(..., description="預測價格（USD）")
    price_bucket: str = Field(..., description="價格帶分類")
    bucket_index: int = Field(..., description="價格帶索引（0=低, 1=中, 2=高）")
    model_used: str = Field(..., description="使用的模型名稱")
    features_detected: dict = Field(..., description="偵測到的特徵摘要")


class ModelInfoResponse(BaseModel):
    best_model: str
    r2: float
    bucket_accuracy: float
    thresholds_usd: list[int]
    bucket_labels: list[str]
    n_training_samples: int
    n_features: int
    sbert_model: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool


# ============================================================
# 特徵工程（與訓練時完全一致）
# ============================================================

def extract_design_features(title: str, description: str, skills: list[str], currency: str) -> dict:
    title_lower = (title or '').lower()
    desc_lower = (description or '').lower()
    skills_set = set(skills)
    f = {}

    # 設計子類型（13 種）
    f['is_logo'] = int('logo' in title_lower or 'Logo Design' in skills_set)
    f['is_brochure'] = int('brochure' in title_lower or 'Brochure Design' in skills_set)
    f['is_banner'] = int('banner' in title_lower or 'Banner Design' in skills_set)
    f['is_packaging'] = int('packaging' in title_lower or 'Packaging Design' in skills_set)
    f['is_illustration'] = int('illustration' in title_lower or 'Illustration' in skills_set)
    f['is_brand_identity'] = int(
        any(kw in title_lower for kw in ['brand identity', 'brand design', 'branding package'])
        or 'Brand Identity' in skills_set
    )
    f['is_social_media'] = int(
        any(kw in title_lower or kw in desc_lower for kw in ['social media', 'instagram', 'facebook post'])
    )
    f['is_ui_ux'] = int(
        any(kw in title_lower or kw in desc_lower for kw in ['ui design', 'ux design', 'ui/ux', 'wireframe', 'mockup'])
    )
    f['is_infographic'] = int('infographic' in title_lower or 'infographic' in desc_lower)
    f['is_book_cover'] = int(
        any(kw in title_lower or kw in desc_lower for kw in ['book cover', 'ebook cover', 'album cover'])
    )
    f['is_flyer'] = int(
        any(kw in title_lower or kw in desc_lower for kw in ['flyer', 'poster', 'leaflet'])
    )
    f['is_presentation'] = int(
        any(kw in title_lower or kw in desc_lower for kw in ['presentation', 'powerpoint', 'pitch deck', 'slide'])
    )
    f['is_tshirt'] = int(
        any(kw in title_lower or kw in desc_lower for kw in ['t-shirt', 'tshirt', 'merchandise'])
    )

    subtype_cols = [k for k in f if k.startswith('is_')]
    f['subtype_count'] = sum(f[k] for k in subtype_cols)

    # 交付物數量
    deliverable_patterns = [
        (r'(\d+)\s*(?:logo|logos)', 'logo_count'),
        (r'(\d+)\s*(?:banner|banners)', 'banner_count'),
        (r'(\d+)\s*(?:design|designs)', 'design_count'),
        (r'(\d+)\s*(?:page|pages)', 'page_count'),
        (r'(\d+)\s*(?:concept|concepts|option|options)', 'concept_count'),
        (r'(\d+)\s*(?:revision|revisions)', 'revision_count'),
    ]
    total_del = 0
    for pat, fname in deliverable_patterns:
        match = re.search(pat, desc_lower)
        cnt = int(match.group(1)) if match else 0
        f[fname] = cnt
        total_del += cnt
    f['total_deliverable_count'] = total_del
    f['has_deliverable_count'] = int(total_del > 0)

    # 品質需求
    f['requires_source_file'] = int(
        any(kw in desc_lower for kw in ['source file', 'ai file', 'psd file', 'editable', 'vector file'])
    )
    f['requires_print_ready'] = int(
        bool(re.search(r'\bprint[\s-]?ready\b', desc_lower)) or 'cmyk' in desc_lower or '300 dpi' in desc_lower
    )
    f['requires_high_res'] = int(
        any(kw in desc_lower for kw in ['high resolution', 'high-resolution', 'hi-res'])
    )
    f['mentions_brand_guideline'] = int(
        any(kw in desc_lower for kw in ['brand guideline', 'style guide', 'brand guide'])
    )
    f['quality_score'] = (
        f['requires_source_file'] + f['requires_print_ready'] +
        f['requires_high_res'] + f['mentions_brand_guideline']
    )

    # Adobe 工具
    adobe_tools = ['Adobe Illustrator', 'Adobe Photoshop', 'Adobe InDesign',
                   'Illustrator', 'Photoshop', 'InDesign']
    f['adobe_tool_count'] = sum(1 for s in skills if s in adobe_tools)
    f['uses_canva'] = int('Canva' in skills_set)
    f['uses_figma'] = int('Figma' in skills_set)

    # 基礎特徵
    f['skill_count'] = len(skills)
    f['desc_length'] = len(description or '')
    f['is_south_asian'] = int(currency in ['INR', 'PKR', 'BDT'])

    return f


def build_feature_vector(title: str, description: str, skills: list[str], currency: str) -> np.ndarray:
    """將單筆輸入轉為模型所需的特徵向量"""
    # 1. 衍生特徵
    feat = extract_design_features(title, description, skills, currency)
    feat_values = [feat[col] for col in model_bundle['feature_columns']
                   if not col.startswith('emb_') and not col.startswith('sk_')]

    # 2. SBERT Embedding → PCA
    text = (title or '') + '. ' + (description or '')
    embedding = sbert_model.encode([text])  # (1, 384)
    emb_pca = model_bundle['pca'].transform(embedding)  # (1, 70)

    # 3. Skills multi-hot → SVD
    s2i = model_bundle['s2i']
    mh = np.zeros((1, len(s2i)))
    for s in skills:
        if s in s2i:
            mh[0, s2i[s]] = 1
    skills_svd = model_bundle['svd'].transform(csr_matrix(mh))  # (1, 25)

    # 4. 合併
    X = np.concatenate([
        np.array([feat_values], dtype=np.float32),
        emb_pca.astype(np.float32),
        skills_svd.astype(np.float32),
    ], axis=1)

    return X


# ============================================================
# API Endpoints
# ============================================================

@router.get("/ml/health", response_model=HealthResponse, tags=["ML 定價模型"])
async def ml_health_check():
    """ML 模型健康檢查"""
    return HealthResponse(
        status="ok",
        model_loaded=model_bundle is not None and sbert_model is not None,
    )


@router.get("/ml/model/info", response_model=ModelInfoResponse, tags=["ML 定價模型"])
async def get_model_info():
    """取得模型基本資訊與評估指標"""
    _ensure_models_loaded()
    best_name = model_bundle['best_model_name']
    metrics = model_bundle['metrics'][best_name]
    return ModelInfoResponse(
        best_model=best_name,
        r2=metrics['R2'],
        bucket_accuracy=metrics['Bucket_Acc'],
        thresholds_usd=model_bundle['thresholds'],
        bucket_labels=model_bundle['bucket_labels'],
        n_training_samples=model_bundle['train_info']['n_train'],
        n_features=model_bundle['train_info']['n_features'],
        sbert_model=model_bundle['sbert_model_name'],
    )


@router.post("/predict", response_model=PredictResponse, tags=["ML 定價模型"])
async def predict_price(req: PredictRequest):
    """
    預測平面設計專案價格

    輸入專案的標題、描述、技能標籤與幣別，回傳預測價格與價格帶分類。
    """
    _ensure_models_loaded()

    # 建構特徵向量
    X = build_feature_vector(req.title, req.description, req.skills, req.currency)

    # 預測
    pred_log = model_bundle['best_model'].predict(X)
    pred_usd = float(np.expm1(pred_log[0]))
    pred_usd = max(pred_usd, 0)  # 確保非負

    # 分桶
    thresholds = model_bundle['thresholds']
    labels = model_bundle['bucket_labels']
    bucket_idx = 0
    for t in thresholds:
        if pred_usd > t:
            bucket_idx += 1

    # 偵測到的特徵摘要
    feat = extract_design_features(req.title, req.description, req.skills, req.currency)
    detected_subtypes = [k.replace('is_', '') for k in feat if k.startswith('is_') and feat[k] == 1]
    features_summary = {
        "subtypes": detected_subtypes,
        "subtype_count": feat['subtype_count'],
        "total_deliverables": feat['total_deliverable_count'],
        "quality_score": feat['quality_score'],
        "adobe_tool_count": feat['adobe_tool_count'],
        "skill_count": feat['skill_count'],
        "is_south_asian_market": bool(feat['is_south_asian']),
    }

    return PredictResponse(
        predicted_price_usd=round(pred_usd, 2),
        price_bucket=labels[bucket_idx],
        bucket_index=bucket_idx,
        model_used=model_bundle['best_model_name'],
        features_detected=features_summary,
    )


@router.post("/predict/all", tags=["ML 定價模型"])
async def predict_all_models(req: PredictRequest):
    """
    使用所有模型預測並比較結果

    回傳 5 個模型的預測結果，可用於比較不同模型的差異。
    """
    _ensure_models_loaded()

    X = build_feature_vector(req.title, req.description, req.skills, req.currency)
    thresholds = model_bundle['thresholds']
    labels = model_bundle['bucket_labels']

    results = {}
    for name, model in model_bundle['models'].items():
        pred_log = model.predict(X)
        pred_usd = max(float(np.expm1(pred_log[0])), 0)
        bucket_idx = sum(1 for t in thresholds if pred_usd > t)
        metrics = model_bundle['metrics'][name]
        results[name] = {
            "predicted_price_usd": round(pred_usd, 2),
            "price_bucket": labels[bucket_idx],
            "r2": metrics['R2'],
            "is_best": name == model_bundle['best_model_name'],
        }

    return results
