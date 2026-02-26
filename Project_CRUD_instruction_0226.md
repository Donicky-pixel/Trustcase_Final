# 專案管理 (Project) CRUD 操作手冊

## 📌 概述
這份文件說明了已實作的 12 個專案管理 (Project) CRUD 及狀態機端點。
所有 API 端點皆位於 `http://127.0.0.1:8000/api/v1` 下。本機測試可直接透過 Swagger UI (`http://127.0.0.1:8000/docs`) 進行。

## 🚀 測試環境準備
由於使用了 Supabase，請確保根目錄下的 `.env` 檔案內包含：
```env
SUPABASE_URL=你的_supabase_url
SUPABASE_KEY=你的_anon_key
```

## 🛠 端點與 JSON 範例

### 1. 建立專案草稿 (Draft)
- **POST** `/api/v1/projects`
- **說明**：發案者建立一個新的專案。系統會將狀態預設為 `draft`。
- **Request Body 範例**：
```json
{
  "client_id": "00000000-0000-0000-0000-111111111111",
  "title": "電商後台管理系統",
  "description": "需要開發一個完整的電商後台管理系統，包含商品管理、訂單管理...",
  "project_type": "web_development",
  "budget_type": "fixed",
  "budget_amount": 100000
}
```

### 1.5. 直接發布專案 (Direct Publish)
- **POST** `/api/v1/projects/direct-publish`
- **說明**：發案者在沒有草稿的情況下，直接建立並立即發布專案。對應 `ProjectCreateRequest` 模型。系統背後會先建立 `draft` 再立即推進至 `published` 狀態。
- **Request Body 範例**（與建立專案草稿的模型相同）：
```json
{
  "client_id": "00000000-0000-0000-0000-111111111111",
  "title": "電商後台管理系統 (直接發布)",
  "description": "需要開發一個完整的電商後台管理系統，包含商品管理、訂單管理...",
  "project_type": "web_development",
  "budget_type": "fixed",
  "budget_amount": 100000
}
```
- **💡 前端串接指南（發布流程判斷）**：
  前端只需要判斷：「我現在手上是不是已經有一個合法的 `project_id`？」
  - **沒有 `project_id` (全新表單)** -> 打 `POST /api/v1/projects/direct-publish`。
  - **有 `project_id` (編輯草稿)** -> 先 `PATCH /api/v1/projects/{project_id}` 儲存更新，再打 `POST /api/v1/projects/{project_id}/publish`。

### 2. 更新專案（包含繼續編輯草稿）
- **PATCH** `/api/v1/projects/{projectId}`
- **說明**：發案者繼續編輯還未發布的草稿。所有欄位都是選填（Optional）。
- **Request Body 範例**：
```json
{
  "title": "電商後台管理系統 (更新)",
  "budget_amount": 120000,
  "estimated_hours": 150
}
```

### 3. 列出專案列表
- **GET** `/api/v1/projects?page=1&page_size=10&status=draft`
- **說明**：支援透過 `status` / `client_id` 過濾，並支援分頁。

### 4. 取得專案詳情
- **GET** `/api/v1/projects/{projectId}`
- **說明**：根據 `projectId` 獲取詳細資訊。

### 5. 刪除草稿專案
- **DELETE** `/api/v1/projects/{projectId}`
- **說明**：只能刪除狀態為 `draft` 的專案，其餘狀態會回傳 400 錯誤。

### 6. 狀態機：發布專案
- **POST** `/api/v1/projects/{projectId}/publish`
- **說明**：將專案狀態由 `draft` 變更為 `published`。如果不符合狀態移轉規則，將拋出例外。

### 7. 狀態機：關閉專案
- **POST** `/api/v1/projects/{projectId}/close`
- **說明**：將處於其他狀態的專案強制標記為 `cancelled`。

### 8 ~ 12. 報價相關端點 (Quotes)
目前報價機制皆以 `/api/v1/projects/{projectId}/quotes` 為基礎：
- **GET** `/api/v1/projects/{projectId}/quotes`
- **POST** `/api/v1/projects/{projectId}/quotes` （Body 與 BidCreateRequest 相符即可）
- **PATCH** `/api/v1/projects/{projectId}/quotes/{quoteId}` 

#### 狀態機：將報價設為候選 (Shortlist)
- **POST** `/api/v1/projects/{projectId}/quotes/{quoteId}/shortlist`
- **說明**：案主將特定報價設為 `shortlisted`，系統會**自動將該專案狀態從 `published` 改為 `negotiating`**。

#### 狀態機：接受報價
- **POST** `/api/v1/projects/{projectId}/quotes/{quoteId}/accept`
- **說明**：案主正式接受報價。系統會記錄接受的報價 ID，並**自動將專案狀態推進為 `active`**，代表專案正式啟動。

### 13. 狀態機：完成專案 (Complete)
- **POST** `/api/v1/projects/{projectId}/complete`
- **說明**：專案標記為 `completed`，代表專案順利結束並撥款（目前暫不處理金流，僅觸發狀態機並記錄案主評分）。必須由案主 (`client` 或 `hybrid`) 操作。
- **Request Body 範例**：
```json
{
  "completion_score": 5
}
```

### 14. Clerk Webhook 同步 (User Sync)
- **POST** `/api/v1/webhooks/clerk`
- **說明**：用於接收來自 Clerk 的 Webhook 事件 (`user.created`, `user.updated`, `user.deleted`)，並自動同步到後端 `users` 資料表。此 API 僅供 Clerk 官方伺服器觸發，需附帶合法的 `svix` 簽章標頭。

---

## 🔐 權限與身份驗證 (新增)
所有的 `/projects` 與 `/quotes` 端點均已整合 Clerk JWT 與「雙重身份控制系統」。
發送 Request 時，**必須**在 Header 加上：
```http
Authorization: Bearer <Clerk_Session_Token>
```
依據資源屬性，系統會檢查當前使用者的 `identity_type`，若權限不符將回傳 `403 Forbidden`：
- **發案者專屬 (`client` 或 `hybrid`)**：建立專案、發布專案、關閉專案、完成專案、將報價設為候選、接受報價。
- **接案者專屬 (`freelancer` 或 `hybrid`)**：提交報價、更新報價。
