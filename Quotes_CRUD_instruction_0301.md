# Quotes (投標與報價) CRUD 操作手冊

## 📌 概述
這份文件說明了已實作的 Quotes 相關 API 端點。
這些 API 是基於雙重身份系統實作，不同端點對應的身份要求不同。

## 🔐 權限與身份驗證
所有的 `/quotes` 端點均已整合 Clerk JWT 與「雙重身份控制系統」。
發送 Request 時，**必須**在 Header 加上：
```http
Authorization: Bearer <Clerk_Session_Token>
```
依據資源屬性，系統會檢查當前使用者的 `identity_type`，若權限不符將回傳 `403 Forbidden`：
- **發案者專屬 (`client` 或 `hybrid`)**：查看報價列表、更改報價狀態(設為候選/接受/拒絕)。
- **接案者專屬 (`freelancer` 或 `hybrid`)**：提交報價。

---

## 🛠 端點與 JSON 範例

### 1. 提交報價 (Submit Quote)
- **POST** `/api/v1/projects/{project_id}/quotes`
- **權限要求**：Freelancer 或 Hybrid (**必須**有 Clerk JWT)
- **說明**：接案者對指定專案進行投標，狀態會自動設為 `submitted`。
- **Request Body 範例**：
```json
{
  "amount": 100000,
  "duration_weeks": 6,
  "summary": "我們團隊有豐富的電商開發經驗，將在頭兩週完成版面設計，後四週進行開發與測試，並提供三個月免費維護。"
}
```

### 2. 查看專案所有報價 (List Quotes)
- **GET** `/api/v1/projects/{project_id}/quotes`
- **權限要求**：Client 或 Hybrid (**必須**有 Clerk JWT)
- **說明**：發案者查看自己專案收到的所有投標報價。
- **Request Body**：無 (GET 請求)

### 3. 更新報價狀態 (Update Quote Status)
- **PATCH** `/api/v1/projects/{project_id}/quotes/{quote_id}/status`
- **權限要求**：Client 或 Hybrid (**必須**有 Clerk JWT)
- **說明**：發案者更改某個報價的狀態（例如設為已讀 `viewed`、設為候選 `shortlisted`、接受 `accepted` 或拒絕 `rejected`）。同時可選填反饋意見 (`feedback`)。
  - 若將狀態設為 `shortlisted`，除了更新報價狀態外，會連帶推動專案進入 `NEGOTIATING` (洽談中) 狀態。
  - 若將狀態設為 `accepted`，專案會記錄 `accepted_quote_id`，並且專案狀態會自動推進為 `ACTIVE` (正式啟動)。
- **Request Body 範例 (設為候選並給予回饋)**：
```json
{
  "status": "shortlisted",
  "feedback": "經驗看起來很豐富，想進一步面談確認細節。"
}
```
- **Request Body 範例 (接受報價)**：
```json
{
  "status": "accepted",
  "feedback": "同意報價，我們準備開始這項專案！"
}
```
- **Request Body 範例 (拒絕報價)**：
```json
{
  "status": "rejected",
  "feedback": "很抱歉，因為預算考量，我們選擇了其他團隊。"
}
```
