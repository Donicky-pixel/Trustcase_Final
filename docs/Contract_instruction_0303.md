# 合約管理 (Contract) API 操作手冊

## 📌 概述
這份文件說明了已實作的 **合約管理 (Contract)** 相關 API 端點。
合約模組支援自動生成合約、雙方電子簽署（業主先簽 → 接案者再簽）、SHA-256 內容存證，確保合約內容不可竄改。

> **合約狀態流程**：`draft` → 業主簽署 → `pending_freelancer` → 接案者簽署 → `active`

## 🔐 權限與身份驗證
所有 `/contracts/*` 端點均需要 Clerk JWT：
```http
Authorization: Bearer <Clerk_Session_Token>
```
合約操作有嚴格的參與者權限控制：
- **生成合約**：僅限專案業主 (`client`)。
- **簽署合約**：僅限合約的業主或接案者（依簽署順序）。
- **查看合約**：僅限合約的業主或接案者。

---

## 🛠 端點與 JSON 範例

### 1. 生成合約 (Generate Contract)
- **POST** `/api/v1/projects/{project_id}/contract`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：為指定專案生成一份合約，狀態為 `draft`。系統自動計算 `content_hash` (SHA-256) 作為合約內容存證。一個專案只能有一份 `active` 合約，若已有 active 合約會回傳 `409 Conflict`。
- **Request Body 範例**：
```json
{
  "terms": {
    "scope": "開發 TrustCase MVP 平台，含前後端完整功能",
    "payment_terms": "依里程碑入金，藍新授權/請款模式",
    "ip_assignment": "buyout",
    "dispute_resolution": "平台仲裁",
    "warranty_period": "交付後 30 天免費修正",
    "confidentiality": "雙方保密 2 年"
  }
}
```
- **Response 範例**：
```json
{
  "id": "con_xxx",
  "project_id": "proj_abc123",
  "client_id": "user_client_001",
  "freelancer_id": "user_freelancer_001",
  "status": "draft",
  "content_hash": "e3b0c44298fc1c149...",
  "terms": { "scope": "...", "payment_terms": "...", ... },
  "client_signed": false,
  "freelancer_signed": false,
  "created_at": "2026-03-03T12:00:00Z"
}
```

### 2. 簽署合約 (Sign Contract)
- **POST** `/api/v1/contracts/{contract_id}/sign`
- **權限要求**：合約參與者（業主或接案者），**必須**附帶 Clerk JWT。
- **說明**：雙方依序簽署合約。簽署順序為**業主先簽 → 接案者再簽**。
  - 業主簽署後：狀態變為 `pending_freelancer`。
  - 接案者簽署後：狀態變為 `active`（合約生效）。
  - 系統自動記錄簽署者 IP、時間。
  - 必須同意條款 (`agreed_to_terms: true`) 才能簽署。
- **Request Body 範例**：
```json
{
  "agreed_to_terms": true
}
```
- **Response 範例（業主簽署後）**：
```json
{
  "id": "con_xxx",
  "status": "pending_freelancer",
  "client_signed": true,
  "client_signed_at": "2026-03-03T12:05:00Z",
  "client_signed_ip": "203.204.100.50",
  "freelancer_signed": false
}
```
- **Response 範例（接案者簽署後）**：
```json
{
  "id": "con_xxx",
  "status": "active",
  "client_signed": true,
  "freelancer_signed": true,
  "freelancer_signed_at": "2026-03-03T14:00:00Z",
  "freelancer_signed_ip": "211.72.50.100"
}
```

### 3. 查看合約詳情 (Get Contract)
- **GET** `/api/v1/contracts/{contract_id}`
- **權限要求**：合約參與者，**必須**附帶 Clerk JWT。
- **說明**：根據 `contract_id` 取得合約完整資訊，包含簽署狀態與 IP 紀錄。非合約參與者會收到 `403 Forbidden`。
- **Request Body**：無。

### 4. 我的合約列表 (List My Contracts)
- **GET** `/api/v1/users/me/contracts`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：列出當前使用者參與的所有合約（不論角色是業主或接案者）。
- **Query Parameters**：
  - `status`（篩選合約狀態，例如 `active`、`draft`、`pending_freelancer`）
  - `limit`（每頁筆數，預設 20，最大 100）
  - `cursor`（分頁游標）
- **Request Body**：無。

---

## ⚙️ 合約狀態機

```
draft → (業主簽署) → pending_freelancer → (接案者簽署) → active
```

| 狀態 | 說明 |
|------|------|
| `draft` | 合約已生成，等待業主簽署 |
| `pending_freelancer` | 業主已簽，等待接案者簽署 |
| `active` | 雙方皆已簽署，合約生效 |

> **注意事項**：
> - 一個專案同時只能有一份 `active` 合約。
> - 合約生效後 `content_hash` 可用於驗證合約內容是否被篡改。
> - 所有簽署操作會自動寫入審計日誌 (`contract.signed`)。
