# 專案管理 (Project) CRUD 操作手冊

## 📌 概述
這份文件說明了已實作的 **專案管理 (Project)** CRUD 及狀態機端點。
所有 API 端點皆位於 `http://127.0.0.1:8000/api/v1` 下。本機測試可直接透過 Swagger UI (`http://127.0.0.1:8000/docs`) 進行。

*報價 (Quotes) 相關操作已獨立拆分，請參閱 [Quotes API 操作手冊](Quotes_CRUD_instruction_0301.md)*。

## 🚀 測試環境準備
由於使用了 Supabase，請確保根目錄下的 `.env` 檔案內包含：
```env
SUPABASE_URL=你的_supabase_url
SUPABASE_KEY=你的_anon_key
```

## � 權限與身份驗證預備
建立、編輯專案與驅動專案狀態均有嚴格的「雙重身份控制」保護。
發送 Request 時，**是否需要附帶 JWT 視端點而定**。
若需附帶，請在 Header 加上：
```http
Authorization: Bearer <Clerk_Session_Token>
```
依據資源屬性，系統會檢查當前使用者的 `identity_type` 是否合法。

---

## �🛠 端點與 JSON 範例

### 1. 建立專案草稿 (Draft)
- **POST** `/api/v1/projects`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：發案者建立一個新的專案。系統會將狀態預設為 `draft`。
- **Request Body 範例**（`title` 為必填）：
```json
{
  "title": "電商後台管理系統",
  "description": "需要開發一個完整的電商後台管理系統，包含商品管理、訂單管理...",
  "project_type": "web_development",
  "budget_type": "fixed",
  "budget_amount": 100000,
  "hourly_rate": 0,
  "currency": "TWD",
  "estimated_hours": 0,
  "is_poc": false,
  "poc_amount": 0
}
```

### 2. 直接發布專案 (Direct Publish)
- **POST** `/api/v1/projects/direct-publish`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：沒有草稿的情況下，直接建立並立即發布專案。系統背後會先建立 `draft` 再立即推進至 `published` 狀態。
- **Request Body 範例**（與建立草稿的模型相同）：
```json
{
  "title": "電商後台管理系統 (直接發布)",
  "description": "急件！需要開發一個完整的電商後台管理系統，包含商品管理、訂單管理...",
  "project_type": "web_development",
  "budget_type": "fixed",
  "budget_amount": 120000
}
```
- **💡 前端串接指南（發布流程判斷）**：
  如果已經存有草稿（有 `project_id`），請先打 `PATCH /api/v1/projects/{project_id}` 儲存變更，再打 **狀態機 API：發布專案 (`POST /api/v1/projects/{project_id}/publish`)**。

### 3. 更新專案（繼續編輯草稿）
- **PATCH** `/api/v1/projects/{project_id}`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：發案者繼續編輯還未發布的草稿。所有欄位都是選填（Optional），只會更新有傳的欄位。
- **Request Body 範例**：
```json
{
  "title": "電商後台管理系統 (更新標題)",
  "budget_amount": 130000,
  "estimated_hours": 150
}
```

### 4. 列出專案列表
- **GET** `/api/v1/projects`
- **權限要求**：公開端點，**不需**附帶 Clerk JWT。
- **說明**：取得專案列表，支援過濾與分頁。
- **Query Parameters**：
  - `page` (預設 1)
  - `page_size` (預設 10)
  - `status` (篩選狀態，例如 `published`)
  - `client_id` (取得特定業主的專案)
- **Request Body**：無。

### 5. 取得專案詳情
- **GET** `/api/v1/projects/{project_id}`
- **權限要求**：公開端點，**不需**附帶 Clerk JWT。
- **說明**：根據 `project_id` 獲取詳細資訊。
- **Request Body**：無。

### 6. 刪除草稿專案
- **DELETE** `/api/v1/projects/{project_id}`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：只能刪除狀態為 `draft` 的專案，若狀態不符會回傳 400 錯誤。
- **Request Body**：無。

---

## ⚙️ 專案狀態推移 (State Machine) 端點

> **💡 自動狀態推移提醒：**
> 專案的 `negotiating` (洽談中) 與 `active` (正式啟動) 狀態，是透過 **報價 (Quotes) API** 自動連動的，不需直接呼叫 Project API 推進：
> - 案主將某報價設為 `shortlisted` -> 專案狀態自動推進至 `negotiating`。
> - 案主將某報價設為 `accepted` -> 專案狀態自動推進至 `active`。

### 7. 發布草稿為正式專案
- **POST** `/api/v1/projects/{project_id}/publish`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：將專案狀態由 `draft` 變更為 `published`。如果不符合狀態移轉規則，將拋出錯誤。
- **Request Body**：無。

### 8. 關閉/終止專案
- **POST** `/api/v1/projects/{project_id}/close`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：將專案強制標記為 `cancelled`。這是一個終止操作。
- **Request Body**：無。

### 9. 專案完工與撥款 (Complete)
- **POST** `/api/v1/projects/{project_id}/complete`
- **權限要求**：發案者 (`client` 或 `hybrid`)，**必須附帶 Clerk JWT**。
- **說明**：當專案目前為 `active`，由案主點擊完成，狀態將變為 `completed`，代表專案順利結束並觸發撥款後續流程（目前暫不處理金流）。同時必須給予案主評分 (`completion_score`)。
- **Request Body 範例** (`completion_score` 限 1-5)：
```json
{
  "completion_score": 5
}
```
