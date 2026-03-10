# AI 規格生成與需求分析 (Spec & Intake) API 操作手冊

## 📌 概述
這份文件說明了已實作的 **AI 規格生成 (Spec)** 與 **AI 需求分析 (Intake Agent)** 相關 API 端點。
Spec 模組利用 GPT-4o 將模糊的專案描述轉化為結構化的規格書（含 User Story、驗收標準）；
Intake Agent 則提供「一句話建案」功能，AI 會自動補齊所有專案細節並一鍵建立專案、規格書、里程碑。

> **雙模式架構**：有 OpenAI API Key 時走真實 GPT-4o，沒有時走 Mock 模式回傳範例規格，開發/測試均可運行。

## 🔐 權限與身份驗證
所有 `/ai/*` 與 `/specs/*` 端點均需要 Clerk JWT：
```http
Authorization: Bearer <Clerk_Session_Token>
```

---

## 🛠 端點與 JSON 範例

### 1. AI 生成規格書 (Generate Spec)
- **POST** `/api/v1/ai/generate-spec`
- **權限要求**：任何已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：將專案描述交給 GPT-4o，產出結構化規格書，包含 User Stories、驗收標準、技術建議。系統會自動計算 `content_hash` (SHA-256) 作為規格書的防篡改存證。
- **Request Body 範例**：
```json
{
  "description": "我需要一個電商平台，有商品上架、購物車、結帳、會員管理功能",
  "project_id": "proj_abc123",
  "budget_range": {
    "min": 80000,
    "max": 150000
  },
  "tech_stack": ["React", "Node.js", "PostgreSQL"]
}
```
- **Response 範例**：
```json
{
  "spec_id": "spec_xxx",
  "content_hash": "a1b2c3d4e5f6...",
  "spec_json": {
    "user_stories": [
      {
        "title": "商品上架",
        "description": "身為賣家，我希望能上架商品並設定價格",
        "acceptance_criteria": ["可以上傳商品圖片", "可以設定庫存數量"]
      }
    ],
    "tech_recommendations": ["Next.js", "Stripe"],
    "estimated_hours": 480
  }
}
```

### 2. 確認規格書 (Confirm Spec)
- **POST** `/api/v1/specs/{spec_id}/confirm`
- **權限要求**：規格書擁有者，**必須**附帶 Clerk JWT。
- **說明**：將規格書狀態由 `draft` 變更為 `confirmed`。確認後不可再修改。若重複確認會回傳 `409 Conflict`。
- **Request Body**：無。

### 3. 查看專案規格書 (Get Project Spec)
- **GET** `/api/v1/projects/{project_id}/spec`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：取得指定專案的規格書列表（可能有多個版本）。

### 4. 需求對話 (Spec Chat)
- **POST** `/api/v1/specs/chat`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：與 AI 對話討論需求，系統會根據關鍵字自動帶入領域知識（例如提到「登入」會帶入認證相關建議，提到「付款」會帶入金流建議）。
- **Request Body 範例**：
```json
{
  "message": "我想加一個會員登入功能，需要社群登入",
  "project_id": "proj_abc123",
  "context": {
    "previous_spec_id": "spec_xxx"
  }
}
```
- **Response 範例**：
```json
{
  "reply": "建議使用 Clerk 或 Auth0 實作社群登入，支援 Google、Facebook...",
  "suggestions": ["整合 Google OAuth", "加入 LINE Login（台灣用戶常用）"],
  "detected_keywords": ["login", "auth"]
}
```

### 5. 報價估算 (Spec Estimate)
- **POST** `/api/v1/specs/estimate`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：根據規格書或描述，AI 估算開發工時與費用。有 `spec_id` 時信心度較高 (≥0.7)，僅靠描述時信心度偏低 (≤0.6)。
- **Request Body 範例 (有 spec_id)**：
```json
{
  "spec_id": "spec_xxx",
  "complexity": "high"
}
```
- **Request Body 範例 (僅描述)**：
```json
{
  "description": "一個簡單的部落格系統",
  "complexity": "low"
}
```
- **Response 範例**：
```json
{
  "estimated_hours": 320,
  "estimated_cost": {
    "min": 96000,
    "max": 160000
  },
  "confidence": 0.75,
  "breakdown": [
    { "module": "前端 UI", "hours": 120 },
    { "module": "後端 API", "hours": 100 },
    { "module": "測試 + 部署", "hours": 100 }
  ]
}
```

---

## 🤖 Intake Agent (一句話建案)

### 6. AI 需求分析 (Analyze)
- **POST** `/api/v1/ai/intake`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：使用者只要輸入一句模糊需求（如「我想做電商」），AI 會自動補齊所有專案細節：專案名稱、類型、難度、技術棧、預算範圍、建議里程碑等。
- **Request Body 範例**：
```json
{
  "input": "我想做一個類似蝦皮的電商平台",
  "preferred_budget": {
    "min": 100000,
    "max": 300000
  }
}
```
- **Response 範例**：
```json
{
  "id": "intake_xxx",
  "project_name": "多商家電商平台",
  "project_type": "web_application",
  "description": "一個支援多商家入駐的電商平台，具備商品管理、購物車...",
  "difficulty": "hard",
  "required_skills": ["React", "Node.js", "PostgreSQL", "Redis", "Stripe"],
  "budget_range": { "min": 150000, "max": 300000 },
  "suggested_milestones": [
    { "title": "Phase 1 — 基礎架構", "description": "...", "percentage": 25 },
    { "title": "Phase 2 — 商品與購物車", "description": "...", "percentage": 35 },
    { "title": "Phase 3 — 金流與部署", "description": "...", "percentage": 40 }
  ]
}
```

### 7. 查詢分析結果 (Get Intake)
- **GET** `/api/v1/ai/intake/{intake_id}`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：根據 `intake_id` 取得之前的 AI 分析結果。

### 8. 一鍵建案 (Apply Intake)
- **POST** `/api/v1/ai/intake/apply`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：把 AI 補齊的規格一鍵建成「專案 + 規格書 + 里程碑」。系統會自動根據 `suggested_milestones` 的 `percentage` 計算每個里程碑金額。
- **Request Body 範例**：
```json
{
  "intake_id": "intake_xxx"
}
```
- **Response 範例**：
```json
{
  "project_id": "proj_xxx",
  "spec_id": "spec_xxx",
  "milestone_ids": ["ms_001", "ms_002", "ms_003"],
  "message": "專案「多商家電商平台」已建立，含 3 個里程碑"
}
```

---

## 📝 審計日誌 (附帶於 Spec 模組)

### 9. 查看專案操作日誌 (Audit Logs)
- **GET** `/api/v1/projects/{project_id}/audit-logs`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：查看該專案所有操作紀錄（建立、簽約、入金、交付、驗收等），每筆日誌帶有 `payload_hash` (SHA-256) 可驗證是否被篡改。
- **Query Parameters**：
  - `action`（篩選操作類型，例如 `contract.signed`、`milestone.funded`）
  - `limit`（每頁筆數，預設 20）
  - `cursor`（分頁游標）
- **Request Body**：無。
