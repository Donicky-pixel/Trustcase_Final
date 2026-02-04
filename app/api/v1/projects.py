# api/v1/api.py
from fastapi import APIRouter, HTTPException, Body, Query
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
import uuid
from datetime import datetime

api_router_projects = APIRouter()

# --- Schemas (對應前端 CreateProjectFormData) ---

class MilestoneSchema(BaseModel):
    id: str
    title: str
    description: str
    percentage: int
    amount: int
    estimated_days: int
    order_index: int
    status: str

class TeamRoleSchema(BaseModel):
    role: str
    headcount: int
    min_rank_tier: str
    min_on_time_rate: float

class ProjectCreateRequest(BaseModel):
    title: str
    category: str
    description: str
    budget_min: Optional[int] = None
    budget_max: Optional[int] = None
    is_open_pricing: bool = False
    duration_weeks: int = 4
    skills: List[str] = []
    difficulty: str = "medium"
    acceptance_criteria: List[str] = []
    project_type: Literal["solo", "team"] = "solo"
    team_roles: List[TeamRoleSchema] = []
    milestones: List[MilestoneSchema] = []
    escrow_confirmed: bool = False

class ProjectClient(BaseModel):
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None

class ProjectSchema(BaseModel):
    id: str
    title: str
    description: str
    category: str
    project_type: Literal["solo", "team"]
    status: str
    client_id: str
    budget_min: int
    budget_max: int
    budget_range: str
    duration_weeks: int
    deadline_at: Optional[str] = None
    skills: List[str]
    is_anonymous: bool
    created_at: str
    updated_at: str
    client: ProjectClient
    bid_count: int
    is_favorited: bool

class PaginatedProjectResponse(BaseModel):
    items: List[ProjectSchema]
    total: int
    page: int
    page_size: int
    has_more: bool

class MilestoneSchema(BaseModel):
    id: str
    title: str
    description: str
    percentage: int
    amount: int
    estimated_days: int
    order_index: int
    status: Literal["pending", "in_progress", "completed", "paid"]
    deadline_at: Optional[str] = None
    paid_at: Optional[str] = None

class AcceptanceCriteriaSchema(BaseModel):
    id: str
    description: str
    is_ai_generated: bool
    order_index: int

class QASchema(BaseModel):
    id: str
    asked_by: str
    question: str
    answer: Optional[str] = None
    answered_by: Optional[str] = None
    answered_at: Optional[str] = None
    created_at: str

class ClientDetailSchema(BaseModel):
    display_name: Optional[str]
    avatar_url: Optional[str]
    is_verified: bool = True
    total_projects: int = 12
    success_rate_percent: int = 95

class ProjectDetailResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    project_type: str
    status: str
    client_id: str
    budget_min: int
    budget_max: int
    budget_range: str
    duration_weeks: int
    deadline_at: Optional[str]
    skills: List[str]
    difficulty: Optional[str]
    is_anonymous: bool
    created_at: str
    updated_at: str
    bid_count: int
    is_favorited: bool
    client: ClientDetailSchema
    milestones: List[MilestoneSchema]
    acceptance_criteria: List[AcceptanceCriteriaSchema]
    faqs: List[QASchema]

class BidCreateRequest(BaseModel):
    """投標請求模型"""
    amount: int = Field(..., gt=0, description="報價金額", example=100000)
    duration_weeks: int = Field(..., gt=0, description="預估工期(週)", example=6)
    summary: str = Field(..., min_length=30, description="交付方案摘要，至少30字", example="針對此電商後台專案，我預計採用 React 18 搭配 Tailwind CSS 進行前端開發...")

# --- Mock Data ---

MOCK_PROJECT_DETAIL = {
    "1": {
        "id": "1",
        "title": "電商後台管理系統開發",
        "description": "## 專案描述\n\n我們需要開發一個完整的電商後台管理系統，主要功能包含：\n\n### 核心功能\n- **商品管理**：商品上架、下架、編輯、分類管理\n- **訂單管理**：訂單列表、訂單詳情、訂單狀態更新\n...",
        "category": "web_development",
        "project_type": "team",
        "status": "matching",
        "client_id": "client-1",
        "budget_min": 80000,
        "budget_max": 120000,
        "budget_range": "range_30k_100k",
        "duration_weeks": 6,
        "deadline_at": "2026-03-15",
        "skills": ["React", "Node.js", "PostgreSQL", "TypeScript"],
        "difficulty": "hard",
        "is_anonymous": False,
        "created_at": "2026-01-28T10:00:00Z",
        "updated_at": "2026-01-28T10:00:00Z",
        "bid_count": 5,
        "is_favorited": False,
        "client": {
            "display_name": "TechCorp",
            "avatar_url": None,
            "is_verified": True
        },
        "milestones": [
            {"id": "m1", "title": "M1: 需求確認", "description": "確認所有功能需求與技術規格", "percentage": 10, "amount": 10000, "estimated_days": 5, "order_index": 0, "status": "pending"},
            {"id": "m2", "title": "M2: UI/UX 設計", "description": "完成所有頁面的 UI 設計稿", "percentage": 20, "amount": 20000, "estimated_days": 10, "order_index": 1, "status": "pending"},
        ],
        "acceptance_criteria": [
            {"id": "c1", "description": "使用者可透過後台新增、編輯、刪除商品", "is_ai_generated": True, "order_index": 0},
            {"id": "c2", "description": "使用者可查看訂單列表，並更新訂單狀態", "is_ai_generated": True, "order_index": 1},
        ],
        "faqs": [
            {
                "id": "q1",
                "asked_by": "user-1",
                "question": "請問這個專案是否需要支援行動版？",
                "answer": "需要支援平板，但手機版暫時不需要。後台系統主要在桌機上使用。",
                "answered_by": "client-1",
                "answered_at": "2026-01-29T10:00:00Z",
                "created_at": "2026-01-29T08:00:00Z"
            }
        ]
    }
}

# --- Mock Database ---
mock_project_db = {}

# --- Endpoints ---

MOCK_PROJECTS = [
    {
        "id": "1",
        "title": "電商後台管理系統開發",
        "description": "需要開發一個完整的電商後台管理系統，包含商品管理、訂單管理、會員管理、報表分析等功能。系統需要支援多語系，並且有良好的權限控管機制。",
        "category": "web_development",
        "project_type": "team",
        "status": "matching",
        "client_id": "client-1",
        "budget_min": 80000,
        "budget_max": 120000,
        "budget_range": "range_30k_100k",
        "duration_weeks": 6,
        "deadline_at": "2026-03-15",
        "skills": ["React", "Node.js", "PostgreSQL", "TypeScript"],
        "is_anonymous": False,
        "created_at": "2026-01-28T10:00:00Z",
        "updated_at": "2026-01-28T10:00:00Z",
        "client": {"display_name": "TechCorp", "avatar_url": None},
        "bid_count": 5,
        "is_favorited": False,
    },
    {
        "id": "2",
        "title": "企業形象網站設計與開發",
        "description": "需要設計並開發一個現代風格的企業形象網站，包含首頁、關於我們、服務項目、作品展示、聯絡我們等頁面。需要 RWD 支援並且有良好的 SEO。",
        "category": "ui_ux",
        "project_type": "solo",
        "status": "matching",
        "client_id": "client-2",
        "budget_min": 30000,
        "budget_max": 50000,
        "budget_range": "range_30k_100k",
        "duration_weeks": 4,
        "deadline_at": "2026-02-28",
        "skills": ["Figma", "React", "Tailwind CSS"],
        "is_anonymous": True,
        "created_at": "2026-01-27T15:00:00Z",
        "updated_at": "2026-01-27T15:00:00Z",
        "client": {"display_name": "DesignHub", "avatar_url": None},
        "bid_count": 8,
        "is_favorited": True,
    },
    {
        "id": "3",
        "title": "手機 APP 後端 API 開發",
        "description": "為現有的手機 APP 開發 RESTful API，需要包含用戶認證、資料 CRUD、推播通知等功能。使用 Node.js + Express + MongoDB 技術棧。",
        "category": "backend_api",
        "project_type": "solo",
        "status": "matching",
        "client_id": "client-3",
        "budget_min": 50000,
        "budget_max": 80000,
        "budget_range": "range_30k_100k",
        "duration_weeks": 5,
        "deadline_at": None,
        "skills": ["Node.js", "Express", "MongoDB", "Docker"],
        "is_anonymous": False,
        "created_at": "2026-01-26T09:00:00Z",
        "updated_at": "2026-01-26T09:00:00Z",
        "client": {"display_name": "StartupX", "avatar_url": None},
        "bid_count": 3,
        "is_favorited": False,
    },
    {
        "id": "4",
        "title": "AI 聊天機器人整合",
        "description": "需要將 OpenAI GPT API 整合到現有的客服系統中，實現自動回覆、意圖識別、對話歷史管理等功能。",
        "category": "ai_ml",
        "project_type": "solo",
        "status": "matching",
        "client_id": "client-4",
        "budget_min": 100000,
        "budget_max": 150000,
        "budget_range": "range_100k_300k",
        "duration_weeks": 8,
        "deadline_at": "2026-04-01",
        "skills": ["Python", "OpenAI", "LangChain", "FastAPI"],
        "is_anonymous": False,
        "created_at": "2026-01-25T14:00:00Z",
        "updated_at": "2026-01-25T14:00:00Z",
        "client": {"display_name": "AI Solutions", "avatar_url": None},
        "bid_count": 12,
        "is_favorited": False,
    },
    {
        "id": "5",
        "title": "DevOps 基礎設施建置",
        "description": "協助建立 CI/CD pipeline、Docker 容器化部署、Kubernetes 叢集管理。需要熟悉 AWS 或 GCP 雲端服務。",
        "category": "devops",
        "project_type": "solo",
        "status": "matching",
        "client_id": "client-5",
        "budget_min": 60000,
        "budget_max": 90000,
        "budget_range": "range_30k_100k",
        "duration_weeks": 4,
        "deadline_at": "2026-02-20",
        "skills": ["Docker", "Kubernetes", "AWS", "GitHub Actions"],
        "is_anonymous": True,
        "created_at": "2026-01-24T11:00:00Z",
        "updated_at": "2026-01-24T11:00:00Z",
        "client": {"display_name": None, "avatar_url": None},
        "bid_count": 2,
        "is_favorited": False,
    },
]

# --- API Endpoints ---

@api_router_projects.get("/projects", response_model=PaginatedProjectResponse)
async def list_projects(
    search: Optional[str] = None,
    category: Optional[str] = None,
    project_type: Optional[str] = None,
    budget_range: Optional[str] = None,
    skills: List[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50)
):
    """
    功能：列出所有案件（支援搜尋、多重篩選、分頁）
    """
    filtered_data = MOCK_PROJECTS

    # 1. 搜尋篩選
    if search:
        search_lower = search.lower()
        filtered_data = [
            p for p in filtered_data 
            if search_lower in p["title"].lower() or search_lower in p["description"].lower()
        ]

    # 2. 分類與類型篩選
    if category:
        filtered_data = [p for p in filtered_data if p["category"] == category]
    if project_type:
        filtered_data = [p for p in filtered_data if p["project_type"] == project_type]
    if budget_range:
        filtered_data = [p for p in filtered_data if p["budget_range"] == budget_range]

    # 3. 技能篩選 (聯集或交集，此處示範聯集：只要包含其中一個技能即可)
    if skills:
        filtered_data = [
            p for p in filtered_data 
            if any(skill in p["skills"] for skill in skills)
        ]

    # 4. 分頁邏輯
    start = (page - 1) * page_size
    end = start + page_size
    paginated_items = filtered_data[start:end]

    return {
        "items": paginated_items,
        "total": len(filtered_data),
        "page": page,
        "page_size": page_size,
        "has_more": end < len(filtered_data)
    }

@api_router_projects.get("/projects/recommended", response_model=List[ProjectSchema])
async def get_recommended_projects():
    """
    功能：取得為使用者推薦的案件（基於技能匹配）
    """
    # 模擬回傳前三筆作為推薦
    return MOCK_PROJECTS[:3]

@api_router_projects.post("/projects/{project_id}/favorite")
async def toggle_favorite(project_id: str):
    """
    功能：收藏/取消收藏案件
    """
    for project in MOCK_PROJECTS:
        if project["id"] == project_id:
            project["is_favorited"] = not project["is_favorited"]
            return {
                "status": "success", 
                "message": "Favorite status updated", 
                "is_favorited": project["is_favorited"]
            }
    
    raise HTTPException(status_code=404, detail="Project not found")

@api_router_projects.get("/projects/{project_id}", response_model=ProjectSchema)
async def get_project_detail(project_id: str):
    """
    功能：取得篩選後單一案件內容
    """
    project = next((p for p in MOCK_PROJECTS if p["id"] == project_id), None)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@api_router_projects.post("/projects/draft")
async def save_draft(data: ProjectCreateRequest):
    """
    功能：存為草稿
    邏輯：不強制檢查所有欄位完整性，狀態設為 'draft'
    """
    project_id = str(uuid.uuid4())
    
    # 模擬儲存至資料庫
    # db.projects.insert({...})
    new_draft = {
        "id": project_id,
        **data.dict(),
        "status": "draft",
        "updated_at": datetime.now().isoformat()
    }
    mock_project_db[project_id] = new_draft
    
    return {
        "status": "success",
        "message": "Draft saved successfully",
        "project_id": project_id
    }

    '''測試用json
    {
  "title": "我的電商網站草稿",
  "category": "web_development",
  "description": "這是一個初步的計畫，還在構思細節中...",
  "budget_min": 30000,
  "budget_max": 50000,
  "is_open_pricing": false,
  "duration_weeks": 4,
  "skills": ["React", "Node.js"],
  "difficulty": "medium",
  "acceptance_criteria": [
    "基本登入功能"
  ],
  "project_type": "solo",
  "team_roles": [],
  "milestones": [
    {
      "title": "初始階段",
      "description": "專案啟動",
      "percentage": 100,
      "amount": 30000,
      "estimated_days": 7,
      "order_index": 0
    }
  ],
  "escrow_confirmed": false
}
    '''

# 模擬資料庫中的草稿資料 (這裡放你剛才存為草稿的 JSON)
MOCK_DRAFTS = {
    "draft-123-abc": {
        "title": "我的電商網站草稿",
        "category": "web_development",
        "description": "這是一個初步的計畫，還在構思細節中...",
        "budget_min": 30000,
        "budget_max": 50000,
        "is_open_pricing": False,
        "duration_weeks": 4,
        "skills": ["React", "Node.js"],
        "difficulty": "medium",
        "acceptance_criteria": [
            "基本登入功能"
        ],
        "project_type": "solo",
        "team_roles": [],
        "milestones": [
            {
                "title": "初始階段",
                "description": "專案啟動",
                "percentage": 100,
                "amount": 30000,
                "estimated_days": 7,
                "order_index": 0
            }
        ],
        "escrow_confirmed": False
    }
}

@api_router_projects.get("/projects/{project_id}/script")
async def get_project_draft(project_id: str):
    """
    功能：取得案件詳情（用於繼續編輯草稿）
    URL: GET /api/v1/projects/{project_id}
    測試用project_id: draft-123-abc
    """
    # 實際開發時，這裡會寫：
    # project = await supabase.table("projects").select("*").eq("id", project_id).single()
    
    # 模擬從 Mock 資料中搜尋
    project_data = MOCK_DRAFTS.get(project_id)
    
    if not project_data:
        # 如果找不到資料，回傳 404
        raise HTTPException(
            status_code=404, 
            detail=f"Project with ID {project_id} not found"
        )
    
    return {
        "status": "success",
        "data": project_data
    }

@api_router_projects.post("/projects/publish")
async def publish_project(data: ProjectCreateRequest):
    """
    功能：發布案件
    邏輯：需驗證里程碑總和是否為 100%，狀態設為 'published'
    """
    # 1. 後端驗證
    total_percentage = sum(m.percentage for m in data.milestones)
    if total_percentage != 100:
        raise HTTPException(status_code=400, detail="Milestone total percentage must be 100%")
    
    if not data.escrow_confirmed:
        raise HTTPException(status_code=400, detail="Must confirm escrow payment")

    project_id = str(uuid.uuid4())
    
    # 模擬儲存至資料庫並關聯各表
    # await supabase.table("projects").insert(...)
    published_project = {
        "id": project_id,
        **data.dict(),
        "status": "published",
        "published_at": datetime.now().isoformat()
    }
    mock_project_db[project_id] = published_project
    
    return {
        "status": "success",
        "message": "Project published successfully",
        "project_id": project_id,
        "next_step": "waiting_for_escrow_funding"
    }
'''測試用json 1
{
  "title": "專業 RWD 企業官網開發",
  "category": "web_development",
  "description": "我們需要建立一個具備現代感、支援 RWD 手機版的企業官網。包含產品展示區、聯絡表單以及後台管理功能。至少需要 50 字以上的詳細描述來確保開發者了解需求。",
  "budget_min": 60000,
  "budget_max": 100000,
  "is_open_pricing": false,
  "duration_weeks": 8,
  "skills": ["Next.js", "Tailwind CSS", "TypeScript", "Figma"],
  "difficulty": "medium",
  "acceptance_criteria": [
    "首頁加載速度需在 2 秒內 (LCP)",
    "所有表單需具備後端驗證邏輯",
    "支援繁體中文與英文雙語切換"
  ],
  "project_type": "solo",
  "team_roles": [],
  "milestones": [
    {
      "title": "M1: UI/UX 設計確認",
      "description": "完成 Figma 設計稿並由業主簽名確認",
      "percentage": 20,
      "amount": 12000,
      "estimated_days": 10,
      "order_index": 0
    },
    {
      "title": "M2: 前端切版與後台開發",
      "description": "完成所有頁面切版與資料庫串接",
      "percentage": 50,
      "amount": 30000,
      "estimated_days": 20,
      "order_index": 1
    },
    {
      "title": "M3: 最終驗收與上線",
      "description": "完成測試並將網站部署至 Vercel/AWS",
      "percentage": 30,
      "amount": 18000,
      "estimated_days": 7,
      "order_index": 2
    }
  ],
  "escrow_confirmed": true
}
'''
''' 測試用json 2
{
  "title": "大型社群 App 開發專案",
  "category": "mobile_app",
  "description": "這是一個跨平台的社群 App 專案，需要多位專家共同協作。包含即時聊天、動態牆以及支付功能。",
  "budget_min": 200000,
  "budget_max": 500000,
  "is_open_pricing": true,
  "duration_weeks": 12,
  "skills": ["Flutter", "Firebase", "Go", "Redis"],
  "difficulty": "hard",
  "acceptance_criteria": [
    "支援同時 1000 人在線聊天不延遲",
    "通過 iOS 與 Android 商店審核上架"
  ],
  "project_type": "team",
  "team_roles": [
    {
      "role": "frontend",
      "headcount": 2,
      "min_rank_tier": "gold",
      "min_on_time_rate": 0.9
    },
    {
      "role": "backend",
      "headcount": 1,
      "min_rank_tier": "platinum",
      "min_on_time_rate": 0.95
    }
  ],
  "milestones": [
    {
      "title": "M1: 系統架構設計",
      "percentage": 30,
      "amount": 60000,
      "estimated_days": 14,
      "order_index": 0
    },
    {
      "title": "M2: Beta 版本開發",
      "percentage": 40,
      "amount": 80000,
      "estimated_days": 30,
      "order_index": 1
    },
    {
      "title": "M3: 正式版發布",
      "percentage": 30,
      "amount": 60000,
      "estimated_days": 14,
      "order_index": 2
    }
  ],
  "escrow_confirmed": true
}
'''

@api_router_projects.get("/projects/{project_id}/detail", response_model=ProjectDetailResponse)
async def get_project_detail_v2(project_id: str):
    """
    功能：取得案件詳細內容（含里程碑、驗收標準、問答）
    URL: GET /api/v1/projects/{project_id}/detail
    測試 ID: 1
    """
    data = MOCK_PROJECT_DETAIL.get(project_id)
    if not data:
        raise HTTPException(status_code=404, detail="Project detail not found")
    return data

@api_router_projects.post("/projects/{project_id}/bid")
async def submit_bid_v2(project_id: str, bid_data: BidCreateRequest):
    """
    功能：對指定案件提交投標
    URL: POST /api/v1/projects/{project_id}/bid
    """
    # 檢查案件是否存在
    if project_id not in MOCK_PROJECT_DETAIL:
        raise HTTPException(status_code=404, detail="Project not found")

    # 模擬後端邏輯：檢查預算區間、是否重複投標等
    print(f"收到來自用戶的投標：案件ID={project_id}, 金額={bid_data.amount}")

    return {
        "status": "success",
        "message": "投標成功！等待案主審核中",
        "data": {
            "project_id": project_id,
            "bid_amount": bid_data.amount,
            "estimated_weeks": bid_data.duration_weeks,
            "submitted_at": datetime.now().isoformat()
        }
    }