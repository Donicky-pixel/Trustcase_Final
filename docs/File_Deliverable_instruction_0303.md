# 檔案上傳與交付物 (File & Deliverable) API 操作手冊

## 📌 概述
這份文件說明了已實作的 **檔案上傳 (File)** 與 **交付物驗證 (Deliverable)** 相關 API 端點。
檔案模組支援通用檔案上傳（大頭貼、證據截圖等）與交付物專用上傳，所有檔案均自動計算 SHA-256 Hash 存證。

> **雙模式架構**：有 Supabase Storage 連線時上傳到雲端並產生簽名下載 URL（有效期 1 小時），沒有連線時走 in-memory fallback。

## 🔐 權限與身份驗證
所有端點均需要 Clerk JWT：
```http
Authorization: Bearer <Clerk_Session_Token>
```

---

## 🛠 檔案上傳端點

### 1. 上傳檔案 (Upload File)
- **POST** `/api/v1/files/upload`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：通用檔案上傳，支援 `multipart/form-data`。系統自動驗證檔案大小（上限 50MB）與 MIME 類型白名單，並計算 SHA-256 Hash 存證。
- **Content-Type**：`multipart/form-data`
- **Form Fields**：
  - `file`（必填）：上傳的檔案
  - `context`（選填）：用途分類，可為 `general`、`deliverable`、`evidence`（預設 `general`）
  - `related_id`（選填）：關聯的 `project_id` 或 `milestone_id`
- **允許的 MIME 類型**：
  - `application/pdf`
  - `application/zip`
  - `image/png`
  - `image/jpeg`
  - `text/plain`
  - `application/octet-stream`
- **cURL 範例**：
```bash
curl -X POST https://your-api.onrender.com/api/v1/files/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@./trustcase_api_v0.3.zip" \
  -F "context=deliverable" \
  -F "related_id=ms_xxx"
```
- **Response 範例**：
```json
{
  "id": "file_xxx",
  "user_id": "user_001",
  "file_name": "trustcase_api_v0.3.zip",
  "file_url": "https://xxx.supabase.co/storage/v1/object/sign/files/...",
  "file_size": 1048576,
  "mime_type": "application/zip",
  "content_hash": "e3b0c44298fc1c149afbf4c8996fb924...",
  "context": "deliverable",
  "related_id": "ms_xxx",
  "created_at": "2026-03-03T12:00:00Z"
}
```
- **錯誤回應**：
  - 檔案超過 50MB → `422 Validation Error`
  - MIME 類型不允許 → `422 Validation Error`

### 2. 取得檔案資訊 (Get File)
- **GET** `/api/v1/files/{file_id}`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：查看檔案 metadata（名稱、大小、Hash、下載 URL）。Supabase Storage 的簽名 URL 有效期 1 小時，過期後再次呼叫會重新產生。

---

## 📦 交付物驗證端點

### 3. 取得交付物 (Get Deliverable)
- **GET** `/api/v1/deliverables/{delivery_id}`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：查看交付物的完整資訊，包含檔案 URL、Hash、提交時間。

### 4. 驗證交付物完整性 (Verify Hash)
- **GET** `/api/v1/deliverables/{delivery_id}/verify`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：驗證交付物的 SHA-256 Hash 是否與上傳時一致，用於防篡改檢查。
- **Response 範例（驗證通過）**：
```json
{
  "delivery_id": "dlv_xxx",
  "valid": true,
  "original_hash": "e3b0c44298fc1c149...",
  "current_hash": "e3b0c44298fc1c149...",
  "verified_at": "2026-03-03T14:00:00Z"
}
```
- **Response 範例（Hash 不符 — 檔案被篡改）**：
```json
{
  "delivery_id": "dlv_xxx",
  "valid": false,
  "original_hash": "e3b0c44298fc1c149...",
  "current_hash": "7f83b1657ff1fc53b9...",
  "verified_at": "2026-03-03T14:00:00Z"
}
```

### 5. 列出里程碑的交付物 (List Deliverables)
- **GET** `/api/v1/milestones/{milestone_id}/deliverables`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：列出指定里程碑下的所有交付物（可能有多次提交，例如修改後重新提交）。

---

## 🔒 檔案安全機制

| 機制 | 說明 |
|------|------|
| SHA-256 Hash | 上傳時自動計算，可事後驗證檔案是否被篡改 |
| MIME 白名單 | 僅允許安全的檔案類型 |
| 50MB 上限 | 防止惡意大檔案上傳 |
| 簽名 URL | Supabase Storage 簽名 URL，1 小時有效期 |
| 審計日誌 | 每次上傳/刪除都會寫入 audit_logs |

> **💡 前端串接指南**：
> 1. 接案者在「交付物上傳」頁面選擇檔案
> 2. 前端呼叫 `POST /api/v1/files/upload` (multipart/form-data)
> 3. 取得 response 中的 `file_url`、`content_hash`、`file_size`、`file_name`
> 4. 再呼叫 `POST /api/v1/milestones/{id}/submit` 帶入上述資訊
> 5. 業主在驗收頁面可呼叫 `GET /deliverables/{id}/verify` 確認 Hash 一致
