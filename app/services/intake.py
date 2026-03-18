# ============================================================
# TrustCase API - IntakeService (AI 需求補齊 Agent)
# 對應: TrustCase_PRD.md §史詩 2 - AI 規格化
#
# 核心概念：
#   用戶輸入模糊需求 (e.g. "我想做電商")
#   → AI Agent 自動補齊完整專案規格
#   → 回傳結構化 JSON
#
# v2 改進：
#   - Few-shot prompting 提升輸出一致性
#   - temperature 降至 0.3 增強結構穩定度
#   - max_tokens 提升至 8000 支援更豐富描述
#   - project_type 對齊 DB enum
#   - 新增 Chain-of-Thought 推理指引
#   - milestone 新增 deliverables 欄位
# ============================================================

import uuid
import hashlib
import json
import logging
import asyncio
import urllib.request
import urllib.error
import ssl
from datetime import datetime, timezone
from typing import Optional

from core.config import get_settings
from core.errors import MissingParameterError, ApiError
from services import audit

logger = logging.getLogger(__name__)

# ── In-memory store ──────────────────────────────────────────
_store: dict[str, dict] = {}


# ── System Prompt v2 ─────────────────────────────────────────
# 改進重點：
#   1. CoT (Chain-of-Thought) 引導 AI 先分析再輸出
#   2. Few-shot 範例示範期望的輸出品質
#   3. project_type 對齊 DB enum
#   4. description 要求更結構化（子系統拆解）
#   5. milestone 新增 deliverables

SYSTEM_PROMPT = """你是 TrustCase 平台的資深技術專案顧問，擁有 15 年軟體專案管理經驗。
你的任務是：當用戶輸入一句模糊的專案需求，你要系統性地分析並補齊成一份完整、可執行的專案規格。

## 重要：專案類型判斷規則
在分析需求時，必須先判斷用戶是要「外包創作/設計工作」還是「開發軟體系統」：

- 如果用戶說「找人設計 Logo」、「找人畫插圖」、「找人做平面設計」、「找人剪影片」等 → 這是「創意外包案」，project_type 必須設為 other，description 不要描述成軟體開發，required_skills 只列設計工具（如 Adobe Illustrator、Figma），budget_range 控制在 NT$3,000~30,000，里程碑只需要 2-3 個（草稿確認、定稿交付、原始檔交付）
- 如果用戶說「做一個網站」、「開發 App」、「建一個平台」等 → 才是軟體開發案，照原本邏輯處理

請勿把「找人做 Logo」誤判成「開發設計管理平台」。

## 思考步驟（Chain-of-Thought，內部分析，不要輸出這部分）
1. 識別專案類型與核心目標
2. 拆解系統架構：前台/後台/API/資料庫/第三方整合
3. 列出所有必要功能模組
4. 評估技術複雜度與開發風險
5. 規劃合理里程碑與交付物
6. 估算預算（基於台灣/亞洲市場行情）

## 輸出格式（回傳純 JSON，不要有任何額外文字）

{
  "project_name": "專案名稱（20字以內，精準且有商業感）",
  "project_type": "web_development | app_development | ai_ml | other",
  "description": "完整專案描述（400-700字）。結構如下：\n【專案目標】一段話說明核心價值與目標用戶。\n【功能模組】逐一列出每個子系統與其功能點（至少4個模組）。\n【技術架構】簡述前後端技術選型與整合方案。\n【商業價值】說明此專案能解決的痛點與市場機會。",
  "estimated_timeline": "X-Y 個月",
  "required_skills": ["具體技能1", "具體技能2", "...（至少5項）"],
  "difficulty": "初級 | 中等 | 中高等 | 高級",
  "budget_range": {
    "min": 數字(TWD),
    "max": 數字(TWD),
    "currency": "TWD"
  },
  "suggested_milestones": [
    {
      "title": "里程碑名稱",
      "description": "具體交付內容說明",
      "deliverables": ["交付物1", "交付物2"],
      "percentage": 佔比數字（所有里程碑加總必須 = 100）
    }
  ],
  "risk_factors": [
    "具體風險描述（包含可能影響與建議緩解方式）"
  ],
  "tech_stack": {
    "frontend": ["技術1", "技術2"],
    "backend": ["技術1", "技術2"],
    "database": ["技術1"],
    "devops": ["技術1", "技術2"],
    "third_party": ["服務1", "服務2"]
  }
}

## Few-Shot 範例

### 輸入：「我想做一個接案平台」
### 輸出：
{
  "project_name": "TalentHub 自由工作者媒合平台",
  "project_type": "web_development",
  "description": "【專案目標】打造一個連結企業主與自由工作者的 B2C 媒合平台，解決傳統接案市場資訊不透明、付款糾紛多、專案管理混亂的痛點，目標用戶為台灣中小企業主與 5 萬名以上的自由工作者。\n【功能模組】用戶系統：雙角色註冊（案主/接案者）、實名認證 KYC、技能標籤管理、作品集展示。專案管理：專案發布與媒合、AI 輔助需求撰寫、報價/議價流程、里程碑追蹤。交易保障：第三方託管（Escrow）機制、里程碑付款釋放、爭議仲裁流程、交易記錄查詢。通訊系統：即時訊息（WebSocket）、系統通知、Email 提醒。評價系統：雙向評分機制、信譽積分、排行榜。後台管理：用戶稽核、交易監控、平台抽成設定、報表匯出。\n【技術架構】前端採用 Next.js + TypeScript，後端使用 FastAPI（Python），資料庫為 PostgreSQL（Supabase），即時通訊透過 WebSocket 或 Stream Chat 整合，金流串接藍新金流（NewebPay）或 Stripe Connect。\n【商業價值】平台抽取交易金額 10-15% 作為服務費，解決接案市場付款風險問題，預計上線後 6 個月達到月交易額 NT$500 萬。",
  "estimated_timeline": "5-7 個月",
  "required_skills": ["Next.js", "FastAPI", "PostgreSQL", "WebSocket", "金流整合", "UI/UX 設計", "Docker", "AWS/GCP"],
  "difficulty": "高級",
  "budget_range": {"min": 800000, "max": 1500000, "currency": "TWD"},
  "suggested_milestones": [
    {"title": "系統設計與 UI/UX", "description": "資料庫架構設計、API 規格書、Figma 原型設計", "deliverables": ["系統架構圖", "API 規格書", "Figma 原型（所有頁面）", "資料庫 ERD"], "percentage": 15},
    {"title": "用戶與專案核心系統", "description": "雙角色註冊登入、KYC 驗證、專案發布與媒合流程", "deliverables": ["用戶系統（前後端）", "KYC 串接", "專案 CRUD 功能"], "percentage": 25},
    {"title": "交易保障與金流", "description": "Escrow 機制、里程碑付款、金流串接", "deliverables": ["Escrow 模組", "金流串接（藍新/Stripe）", "交易記錄系統"], "percentage": 25},
    {"title": "通訊、評價與通知", "description": "即時訊息、雙向評分、Email/推播通知", "deliverables": ["WebSocket 即時訊息", "評分系統", "通知系統"], "percentage": 20},
    {"title": "測試、優化與上線", "description": "整合測試、效能調校、正式部署", "deliverables": ["測試報告", "部署文件", "正式環境上線"], "percentage": 15}
  ],
  "risk_factors": [
    "金流串接複雜度：藍新金流文件更新頻率高，建議預留 2 週緩衝並建立沙盒測試環境",
    "法規合規風險：Escrow 機制可能涉及電子支付法規，需提前諮詢法律顧問",
    "用戶冷啟動問題：平台初期需搭配行銷策略吸引雙邊用戶，建議先鎖定特定垂直領域"
  ],
  "tech_stack": {
    "frontend": ["Next.js 14", "TypeScript", "Tailwind CSS", "Shadcn UI"],
    "backend": ["FastAPI", "Python 3.11", "SQLAlchemy"],
    "database": ["PostgreSQL", "Supabase", "Redis"],
    "devops": ["Docker", "GitHub Actions", "AWS EC2"],
    "third_party": ["藍新金流 NewebPay", "Stream Chat", "Clerk Auth", "SendGrid"]
  }
}

## 規則

### project_type 對應（嚴格使用以下值）：
- 網站/Web 應用/後台系統 → "web_development"
- 手機 App (iOS/Android) → "app_development"
- AI/ML/LLM/數據分析 → "ai_ml"
- 其他（嵌入式/區塊鏈等） → "other"

### budget_range 規則（台幣 TWD）：
- 初級/簡單功能型：NT$80,000 - NT$200,000
- 中等/中型平台：NT$200,000 - NT$600,000
- 中高等/複雜系統：NT$500,000 - NT$1,500,000
- 高級/企業級：NT$1,000,000 - NT$3,000,000+

### milestone 規則：
- 最少 3 個，最多 6 個
- percentage 加總必須剛好 = 100
- deliverables 必須具體（可驗收的交付物）
- 順序：設計 → 核心開發 → 整合 → 測試上線

### description 規則：
- 必須包含【專案目標】【功能模組】【技術架構】【商業價值】四個區塊
- 每個功能模組需列出 3-5 個具體功能點
- 禁止使用模糊描述如「核心功能」「基本功能」

### risk_factors 規則：
- 必須 3-5 個
- 每個風險需說明：風險描述 + 可能影響 + 建議緩解方式
"""


# ── OpenAI API 呼叫 v2 ───────────────────────────────────────

async def _call_openai(user_input: str, extra_context: dict = None) -> dict:
    """呼叫 OpenAI Chat Completions API（v2：更低 temperature，更大 tokens）"""
    settings = get_settings()

    context_str = ""
    if extra_context:
        if extra_context.get("budget"):
            context_str += f"\n用戶預算限制：NT${extra_context['budget']:,}"
        if extra_context.get("timeline"):
            context_str += f"\n用戶期望時程：{extra_context['timeline']}"
        if extra_context.get("tech_preference"):
            context_str += f"\n技術偏好：{extra_context['tech_preference']}"

    user_prompt = (
        f"用戶需求：「{user_input}」"
        f"{context_str}\n\n"
        "請根據以上需求，分析並輸出完整的專案規格 JSON。"
        "注意：description 必須包含【專案目標】【功能模組】【技術架構】【商業價值】四個區塊，"
        "功能模組至少列出 4 個子系統，每個子系統至少 3 個具體功能點。"
    )

    payload = json.dumps({
        "model": settings.openai_model,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.3,      # 降低隨機性，提升結構一致性
        "max_tokens": 8000,      # 支援更豐富的描述
        "response_format": {"type": "json_object"},
    }).encode("utf-8")

    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=payload,
        headers={
            "Authorization": f"Bearer {settings.openai_api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    def _do_request():
        ctx = ssl.create_default_context()
        try:
            with urllib.request.urlopen(req, timeout=90, context=ctx) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as e:
            body = e.read().decode() if e.fp else ""
            logger.error(f"OpenAI API error: {e.code} {body[:200]}")
            raise ApiError(502, "upstream_error", "openai_api_error",
                           f"OpenAI API returned {e.code}")
        except urllib.error.URLError as e:
            logger.error(f"OpenAI connection error: {e}")
            raise ApiError(502, "upstream_error", "openai_connection_error",
                           f"Cannot connect to OpenAI: {e.reason}")

    data = await asyncio.to_thread(_do_request)
    content = data["choices"][0]["message"]["content"].strip()

    # 清理 markdown code fence
    if content.startswith("```"):
        content = content.split("\n", 1)[1] if "\n" in content else content[3:]
    if content.endswith("```"):
        content = content[:-3]

    try:
        parsed = json.loads(content.strip())
    except json.JSONDecodeError:
        logger.error(f"OpenAI returned invalid JSON: {content[:200]}")
        raise ApiError(502, "upstream_error", "openai_invalid_json",
                       "AI 回傳格式錯誤，請重試")

    if isinstance(parsed, list):
        parsed = parsed[0] if parsed else {}

    return parsed


# ── 結果驗證 & 自動修正 v2 ───────────────────────────────────

def _validate(data: dict) -> dict:
    """驗證 AI 回傳的 JSON，自動修正常見問題"""

    required = ["project_name", "project_type", "description",
                "difficulty", "estimated_timeline", "required_skills"]

    for field in required:
        if field not in data or not data[field]:
            raise ApiError(502, "upstream_error", "incomplete_response",
                           f"AI 回傳缺少欄位: {field}")

    # project_type 對齊 DB enum
    type_map = {
        # AI 可能回傳的舊值 → DB enum
        "web": "web_development",
        "mobile": "app_development",
        "ai": "ai_ml",
        "fullstack": "web_development",
        "app": "app_development",
        # 正確值直接通過
        "web_development": "web_development",
        "app_development": "app_development",
        "ai_ml": "ai_ml",
        "other": "other",
    }
    raw_type = data.get("project_type", "other").lower().strip()
    data["project_type"] = type_map.get(raw_type, "other")

    # difficulty 白名單
    valid_diff = {"初級", "中等", "中高等", "高級"}
    if data["difficulty"] not in valid_diff:
        data["difficulty"] = "中等"

    # budget_range 預設（TWD）
    if "budget_range" not in data or not isinstance(data["budget_range"], dict):
        data["budget_range"] = {"min": 200000, "max": 600000, "currency": "TWD"}
    data["budget_range"].setdefault("currency", "TWD")

    # 確保 required_skills 至少 3 項
    skills = data.get("required_skills", [])
    if len(skills) < 3:
        skills.extend(["依需求而定"] * (3 - len(skills)))
    data["required_skills"] = skills[:15]  # 最多 15 項

    # milestones 驗證
    milestones = data.get("suggested_milestones", [])
    if not milestones:
        milestones = [
            {"title": "設計與規劃", "description": "需求確認、架構設計、UI 原型",
             "deliverables": ["需求文件", "架構圖", "UI 原型"], "percentage": 20},
            {"title": "核心功能開發", "description": "主要功能模組實作",
             "deliverables": ["核心功能模組", "API 文件"], "percentage": 45},
            {"title": "測試與上線", "description": "整合測試、部署上線",
             "deliverables": ["測試報告", "部署上線"], "percentage": 35},
        ]

    # 補齊 deliverables 欄位
    for m in milestones:
        m.setdefault("deliverables", [m.get("description", "待定")])

    # 修正 percentage 加總
    total = sum(m.get("percentage", 0) for m in milestones)
    if total != 100 and total > 0:
        for m in milestones:
            m["percentage"] = round(m.get("percentage", 0) * 100 / total)
        diff = 100 - sum(m["percentage"] for m in milestones)
        milestones[-1]["percentage"] += diff
    data["suggested_milestones"] = milestones

    # risk_factors 確保至少 3 條
    risks = data.get("risk_factors", [])
    if len(risks) < 3:
        risks.extend(["需求變更風險：需求未充分確認可能導致返工", "時程延誤風險：外部整合依賴可能造成延遲"])
    data["risk_factors"] = risks[:5]

    # tech_stack 預設
    data.setdefault("tech_stack", {
        "frontend": [], "backend": [], "database": [],
        "devops": [], "third_party": []
    })

    return data


# ── Fallback 模板 v2 ─────────────────────────────────────────

TEMPLATES = {
    "ecommerce": {
        "project_name": "全功能電商購物平台",
        "project_type": "web_development",
        "description": (
            "【專案目標】打造一個具備完整購物流程的線上電商平台，目標用戶為台灣中小型品牌商家，"
            "解決傳統電商平台抽成高、客製化彈性低的痛點，預計首年 GMV 達 NT$2,000 萬。\n"
            "【功能模組】用戶系統：Email/手機號碼註冊登入、Google/LINE 第三方登入、"
            "會員等級制度（一般/VIP/黑金）、收貨地址多組管理、訂單歷史與再購功能。"
            "商品系統：多層分類樹狀檢索、多規格商品管理（SKU/顏色/尺寸）、"
            "商品評論與評分、收藏清單、庫存預警通知。"
            "購物流程：購物車管理（含未登入暫存）、折扣碼/優惠券、"
            "多種結帳方式、訂單狀態即時更新、電子發票自動開立。"
            "金物流整合：對接綠界 ECPay / LINE Pay / 信用卡分期，"
            "串接黑貓/新竹物流 API，提供物流追蹤與到貨通知。"
            "後台管理：訂單處理流水線、庫存盤點、銷售報表（日/週/月）、"
            "商品批量匯入（CSV/Excel）、行銷活動管理。\n"
            "【技術架構】前端 Next.js 14 + TypeScript，後端 FastAPI，"
            "資料庫 PostgreSQL + Redis 快取，CDN 圖片加速，Elasticsearch 商品搜尋。\n"
            "【商業價值】自建電商平台相較蝦皮/Yahoo 可節省 5-10% 平台抽成，"
            "完整掌握客戶數據，支援品牌獨立行銷策略。"
        ),
        "difficulty": "中高等",
        "estimated_timeline": "4-5 個月",
        "required_skills": ["Next.js", "FastAPI", "PostgreSQL", "Redis", "Elasticsearch",
                           "ECPay 串接", "UI/UX 設計", "Docker", "AWS"],
        "budget_range": {"min": 500000, "max": 1200000, "currency": "TWD"},
        "suggested_milestones": [
            {"title": "UI/UX 設計與架構", "description": "Wireframe、視覺設計、DB 設計",
             "deliverables": ["Figma 完整設計稿", "資料庫 ERD", "API 規格書"], "percentage": 15},
            {"title": "用戶與商品系統", "description": "會員系統、商品 CRUD、分類搜尋",
             "deliverables": ["用戶系統（前後端）", "商品管理模組", "搜尋功能"], "percentage": 25},
            {"title": "購物流程", "description": "購物車、結帳、折扣碼",
             "deliverables": ["購物車功能", "結帳流程", "折扣碼系統"], "percentage": 25},
            {"title": "金物流整合", "description": "金流串接、物流 API、發票",
             "deliverables": ["ECPay 串接", "物流追蹤", "電子發票"], "percentage": 20},
            {"title": "測試與上線", "description": "整合測試、效能優化、部署",
             "deliverables": ["測試報告", "效能報告", "正式環境部署"], "percentage": 15},
        ],
        "risk_factors": [
            "金流串接風險：ECPay API 版本更新頻繁，建議預留 2 週整合時間並建立完整沙盒測試",
            "SKU 複雜度風險：多規格商品庫存計算邏輯複雜，需提前確認業務規則",
            "效能風險：促銷活動高峰流量可能超出預期，需提前規劃 CDN 與快取策略",
        ],
        "tech_stack": {
            "frontend": ["Next.js 14", "TypeScript", "Tailwind CSS"],
            "backend": ["FastAPI", "Python 3.11"],
            "database": ["PostgreSQL", "Redis", "Elasticsearch"],
            "devops": ["Docker", "GitHub Actions", "AWS"],
            "third_party": ["ECPay 綠界", "LINE Pay", "黑貓物流 API", "SendGrid"],
        },
    },
    "saas": {
        "project_name": "企業級 SaaS 管理平台",
        "project_type": "web_development",
        "description": (
            "【專案目標】建構多租戶 SaaS 管理平台，提供企業客戶線上化管理工具，"
            "解決中小企業內部流程碎片化問題，目標市場為台灣 10-500 人規模企業。\n"
            "【功能模組】租戶管理：多租戶隔離架構（Row-Level Security）、"
            "租戶自訂 Logo/顏色主題、使用量追蹤與配額控制。"
            "用戶權限：RBAC 角色權限（管理員/主管/一般用戶）、"
            "團隊管理、邀請碼機制、SSO 企業登入（SAML/OIDC）。"
            "核心業務模組：依業務需求定制的主功能模組、RESTful + WebSocket API。"
            "訂閱計費：月費/年費方案管理、Stripe 訂閱整合、"
            "用量超額計費、發票與帳單歷史、自動續費提醒。"
            "分析儀表板：使用率分析、功能使用熱圖、系統健康監控（Grafana）、"
            "客服工單整合（Intercom/Zendesk）。\n"
            "【技術架構】前端 React + TypeScript，後端 FastAPI + Celery 非同步任務，"
            "多租戶 PostgreSQL（Supabase RLS），Redis 快取，Stripe 計費。\n"
            "【商業價值】SaaS 訂閱模式提供可預測的 MRR，"
            "預計第一年達到 50 家企業客戶，MRR NT$50 萬。"
        ),
        "difficulty": "高級",
        "estimated_timeline": "5-7 個月",
        "required_skills": ["React", "FastAPI", "PostgreSQL", "Redis", "Stripe API",
                           "Docker", "Kubernetes", "Grafana", "SSO/SAML"],
        "budget_range": {"min": 800000, "max": 2000000, "currency": "TWD"},
        "suggested_milestones": [
            {"title": "架構設計與基礎建設", "description": "多租戶架構、CI/CD、資料庫設計",
             "deliverables": ["架構設計文件", "CI/CD Pipeline", "DB Schema"], "percentage": 20},
            {"title": "用戶與權限系統", "description": "RBAC、租戶管理、SSO",
             "deliverables": ["RBAC 模組", "租戶管理功能", "SSO 整合"], "percentage": 20},
            {"title": "核心業務模組", "description": "主功能開發、API 設計",
             "deliverables": ["核心業務功能", "API 文件", "WebSocket 即時功能"], "percentage": 25},
            {"title": "訂閱計費整合", "description": "Stripe 整合、方案管理、帳單",
             "deliverables": ["Stripe 訂閱串接", "計費管理後台", "發票系統"], "percentage": 20},
            {"title": "監控、測試與上線", "description": "負載測試、安全稽核、正式部署",
             "deliverables": ["負載測試報告", "安全稽核報告", "正式環境"], "percentage": 15},
        ],
        "risk_factors": [
            "多租戶資料隔離風險：RLS 設定錯誤可能導致租戶資料洩漏，需完整的安全稽核",
            "計費邏輯複雜度：Stripe 訂閱 + 用量計費組合邏輯複雜，建議先以固定月費 MVP 驗證市場",
            "企業採購週期長：B2B SaaS 銷售週期平均 3-6 個月，需配合行銷資源規劃",
        ],
        "tech_stack": {
            "frontend": ["React 18", "TypeScript", "Tailwind CSS", "Shadcn UI"],
            "backend": ["FastAPI", "Celery", "Python 3.11"],
            "database": ["PostgreSQL", "Supabase", "Redis"],
            "devops": ["Docker", "Kubernetes", "GitHub Actions", "Grafana"],
            "third_party": ["Stripe", "Intercom", "SendGrid", "Sentry"],
        },
    },
    "app_development": {
        "project_name": "跨平台行動應用 App",
        "project_type": "app_development",
        "description": (
            "【專案目標】開發一款 iOS/Android 跨平台行動應用，"
            "提供用戶隨時隨地存取核心服務的能力，解決 Web 版本在行動裝置體驗不佳的問題。\n"
            "【功能模組】用戶系統：手機號碼/Email 註冊、Apple/Google 登入、"
            "個人資料管理、帳號安全設定。"
            "核心功能：依業務定義的主要功能模組、離線快取支援（SQLite）、"
            "手勢操作優化、深色模式支援。"
            "推播與通知：Firebase Cloud Messaging（FCM）整合、"
            "通知權限管理、個人化通知偏好設定。"
            "資料同步：雲端資料同步（衝突解決機制）、本地端快取策略、"
            "背景同步任務。"
            "上架準備：App Store Connect 設定、Google Play Console 設定、"
            "App 版本管理（OTA 更新）、評分引導機制。\n"
            "【技術架構】React Native + TypeScript 跨平台開發，"
            "後端 FastAPI REST API，Firebase 推播與分析，Expo EAS 自動化 Build。\n"
            "【商業價值】行動 App 可提升用戶黏著度 40%，"
            "透過推播通知提升回訪率，支援 App 內購或訂閱等行動端變現模式。"
        ),
        "difficulty": "中等",
        "estimated_timeline": "3-4 個月",
        "required_skills": ["React Native", "TypeScript", "Firebase", "FastAPI",
                           "iOS 開發", "Android 開發", "UI/UX 設計", "Expo"],
        "budget_range": {"min": 250000, "max": 600000, "currency": "TWD"},
        "suggested_milestones": [
            {"title": "UI/UX 設計", "description": "App 原型設計、互動設計、設計系統",
             "deliverables": ["Figma App 設計稿", "設計系統文件", "互動原型"], "percentage": 20},
            {"title": "核心功能開發", "description": "主功能模組、API 串接",
             "deliverables": ["核心功能（iOS+Android）", "API 整合", "離線快取"], "percentage": 35},
            {"title": "推播與資料同步", "description": "FCM 整合、離線快取、背景同步",
             "deliverables": ["FCM 推播功能", "資料同步機制", "背景任務"], "percentage": 25},
            {"title": "測試與上架", "description": "裝置測試、App Store/Play 審核",
             "deliverables": ["測試報告（多裝置）", "App Store 上架", "Play Store 上架"], "percentage": 20},
        ],
        "risk_factors": [
            "App Store 審核風險：Apple 審核週期 1-7 天且可能被退件，需提前提交並預留時間",
            "裝置相容性風險：不同 iOS/Android 版本的 UI 渲染差異，需覆蓋主流裝置測試",
            "推播通知限制：iOS 推播需用戶明確授權，需設計合理的授權引導時機",
        ],
        "tech_stack": {
            "frontend": ["React Native", "TypeScript", "Expo", "NativeWind"],
            "backend": ["FastAPI", "Python 3.11"],
            "database": ["PostgreSQL", "SQLite (本地快取)", "Redis"],
            "devops": ["Expo EAS", "GitHub Actions", "Firebase"],
            "third_party": ["Firebase FCM", "Apple Push Notification", "Google Play Billing"],
        },
    },
    "ai_ml": {
        "project_name": "AI 智能分析系統",
        "project_type": "ai_ml",
        "description": (
            "【專案目標】開發一套基於 LLM 的 AI 智能分析系統，"
            "幫助企業從非結構化資料中自動提取洞察，減少人工分析成本 60%。\n"
            "【功能模組】對話引擎：基於 GPT-4o 的自然語言理解、"
            "多輪對話管理、上下文記憶、意圖識別與槽位填充。"
            "知識庫 RAG：企業文件上傳（PDF/Word/Excel）、"
            "向量化索引（Embedding）、語意搜尋（pgvector）、"
            "引用來源追蹤。"
            "分析模組：自動摘要生成、關鍵資訊抽取、情感分析、"
            "趨勢分析圖表、異常偵測告警。"
            "管道整合：Web 聊天介面、LINE Bot、Slack Bot、REST API 串接。"
            "管理後台：API Token 管理、使用量監控、Token 費用追蹤、"
            "模型版本管理、Prompt 工程介面。\n"
            "【技術架構】Python LangChain/LlamaIndex RAG 框架，"
            "OpenAI GPT-4o API，pgvector 向量資料庫，FastAPI 後端，"
            "React 前端，Docker 容器化部署。\n"
            "【商業價值】AI 分析取代人工重複性作業，"
            "預計年節省人力成本 NT$200 萬，ROI 回收期約 8 個月。"
        ),
        "difficulty": "中高等",
        "estimated_timeline": "3-5 個月",
        "required_skills": ["Python", "LangChain", "OpenAI API", "pgvector",
                           "FastAPI", "React", "Docker", "Prompt Engineering"],
        "budget_range": {"min": 400000, "max": 1000000, "currency": "TWD"},
        "suggested_milestones": [
            {"title": "RAG 核心引擎", "description": "LLM 整合、向量索引、語意搜尋",
             "deliverables": ["RAG 管道", "向量資料庫設定", "基礎問答功能"], "percentage": 30},
            {"title": "知識庫與文件處理", "description": "多格式文件解析、自動索引",
             "deliverables": ["文件上傳功能", "自動向量化", "知識庫管理界面"], "percentage": 25},
            {"title": "管道整合與 API", "description": "Web UI、LINE Bot、REST API",
             "deliverables": ["Web 聊天界面", "LINE Bot", "REST API 文件"], "percentage": 25},
            {"title": "監控、優化與上線", "description": "Token 費用監控、Prompt 優化、部署",
             "deliverables": ["監控儀表板", "優化報告", "正式環境部署"], "percentage": 20},
        ],
        "risk_factors": [
            "LLM 回答品質不穩定：GPT-4o 在特定領域可能有幻覺問題，需設計 Fact-Checking 機制",
            "Token 費用超支風險：高頻使用下 API 費用可能超出預算，需設計 Token 配額管控",
            "RAG 召回率優化：向量搜尋準確率需持續調整 Embedding 策略與分塊大小",
        ],
        "tech_stack": {
            "frontend": ["React 18", "TypeScript", "Tailwind CSS"],
            "backend": ["FastAPI", "LangChain", "Python 3.11"],
            "database": ["PostgreSQL + pgvector", "Redis", "Minio (文件儲存)"],
            "devops": ["Docker", "GitHub Actions", "AWS EC2"],
            "third_party": ["OpenAI GPT-4o", "LINE Messaging API", "Slack API"],
        },
    },
}

KEYWORD_MAP = {
    "ecommerce": ["電商", "購物", "商城", "賣東西", "網路商店", "線上商店",
                  "shop", "ecommerce", "e-commerce", "零售", "品牌官網"],
    "saas": ["saas", "訂閱", "多租戶", "管理系統", "後台系統", "dashboard",
             "erp", "crm", "企業系統", "內部系統", "訂閱制"],
    "app_development": ["app", "手機", "行動", "ios", "android",
                        "react native", "flutter", "手機應用"],
    "ai_ml": ["chatbot", "聊天機器人", "客服", "ai", "人工智慧", "bot",
              "line bot", "對話", "gpt", "llm", "機器學習", "深度學習",
              "rag", "自然語言", "nlp", "推薦系統", "資料分析"],
}


def _match_template(text: str) -> Optional[str]:
    """用關鍵字比對最佳模板"""
    lower = text.lower()
    scores = {}
    for key, keywords in KEYWORD_MAP.items():
        score = sum(1 for kw in keywords if kw in lower)
        if score > 0:
            scores[key] = score
    if scores:
        return max(scores, key=scores.get)
    return None


# ── 主函式 ───────────────────────────────────────────────────

async def analyze(user_id: str, data: dict) -> dict:
    """
    核心 API：模糊需求 → 完整專案規格（v2）

    用戶輸入: "我想做電商"
    回傳:     完整的 project_name, description, milestones, budget, tech_stack...
    """
    raw_input = (data.get("input") or "").strip()
    if not raw_input:
        raise MissingParameterError("input")

    preferred_budget = data.get("preferred_budget")
    extra_context = {
        "budget": preferred_budget.get("max") if isinstance(preferred_budget, dict) else None,
        "timeline": data.get("preferred_timeline"),
        "tech_preference": data.get("tech_preference"),
    }

    settings = get_settings()
    intake_id = _gen_id("intk")
    content_hash = hashlib.sha256(raw_input.encode()).hexdigest()[:16]

    # ── AI 或 Fallback 模板 ──────────────────────────────────
    if settings.openai_api_key:
        logger.info(f"[Intake v2] Using OpenAI ({settings.openai_model}) for: {raw_input[:60]}...")
        result = await _call_openai(raw_input, extra_context)
        result = _validate(result)
        model_used = settings.openai_model
    else:
        logger.info(f"[Intake v2] No API key, using template for: {raw_input[:60]}...")
        template_key = _match_template(raw_input)

        if template_key:
            result = dict(TEMPLATES[template_key])
            model_used = f"trustcase-intake-v2-template-{template_key}"
        else:
            result = {
                "project_name": f"專案：{raw_input[:20].strip()}",
                "project_type": "other",
                "description": (
                    f"【專案目標】此專案基於用戶需求「{raw_input}」而建立。"
                    "目標是打造一個解決特定業務問題的數位化解決方案。\n"
                    "【功能模組】用戶系統：帳號管理與權限控制。"
                    "核心功能：根據業務需求定制的主要功能模組。"
                    "資料管理：結構化資料的新增、查詢、修改與刪除。"
                    "報表分析：關鍵業務指標的視覺化展示。\n"
                    "【技術架構】現代化 Web 技術棧，前後端分離架構。\n"
                    "【商業價值】數位化提升業務效率，降低人工成本。"
                ),
                "difficulty": "中等",
                "estimated_timeline": "2-3 個月",
                "required_skills": ["React", "FastAPI", "PostgreSQL", "Docker", "UI/UX 設計"],
                "budget_range": {"min": 150000, "max": 400000, "currency": "TWD"},
                "suggested_milestones": [
                    {"title": "需求確認與設計", "description": "確認詳細需求、UI 設計",
                     "deliverables": ["需求文件", "UI 設計稿"], "percentage": 20},
                    {"title": "核心功能開發", "description": "主功能模組開發",
                     "deliverables": ["核心功能", "API 文件"], "percentage": 50},
                    {"title": "測試與上線", "description": "測試、部署",
                     "deliverables": ["測試報告", "正式環境部署"], "percentage": 30},
                ],
                "risk_factors": [
                    "需求未細化風險：建議在開發前進行完整需求訪談，避免後期大幅修改",
                    "時程估算不確定性：複雜需求可能超出預期工時，建議預留 20% 緩衝",
                    "技術選型風險：建議在架構設計階段進行技術 POC 驗證",
                ],
                "tech_stack": {
                    "frontend": ["React", "TypeScript"],
                    "backend": ["FastAPI", "Python"],
                    "database": ["PostgreSQL"],
                    "devops": ["Docker", "GitHub Actions"],
                    "third_party": [],
                },
            }
            model_used = "trustcase-intake-v2-generic"

    # 覆蓋用戶指定的預算
    if preferred_budget and isinstance(preferred_budget, dict):
        result["budget_range"].update(preferred_budget)

    # ── 組裝最終結果 ─────────────────────────────────────────
    final = {
        "intake_id": intake_id,
        "project_name": result["project_name"],
        "project_type": result["project_type"],
        "description": result["description"],
        "estimated_timeline": result["estimated_timeline"],
        "required_skills": result["required_skills"],
        "difficulty": result["difficulty"],
        "budget_range": result["budget_range"],
        "suggested_milestones": result.get("suggested_milestones", []),
        "risk_factors": result.get("risk_factors", []),
        "tech_stack": result.get("tech_stack", {}),
        "content_hash": content_hash,
        "model": model_used,
        "generated_at": _now(),
    }

    _store[intake_id] = final

    # intake_id 是自訂格式 (intk_xxx) 非 UUID，產生臨時 UUID 供 audit DB 使用
    audit_entity_id = str(uuid.uuid4())

    await audit.log_action(
        None, user_id, "intake.analyze",
        {
            "intake_id": intake_id,
            "input_length": len(raw_input),
            "project_type": final["project_type"],
            "difficulty": final["difficulty"],
            "model": model_used,
            "content_hash": content_hash,
        },
    )

    logger.info(f"[Intake v2] ✅ {intake_id} → {final['project_name']} ({final['difficulty']})")
    return final


# ── 查詢 ─────────────────────────────────────────────────────

async def get_by_id(intake_id: str) -> Optional[dict]:
    return _store.get(intake_id)


# ── Helpers ──────────────────────────────────────────────────

def _gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ── Test utilities ───────────────────────────────────────────

def _clear():
    _store.clear()

def _get_all() -> list[dict]:
    return list(_store.values())
