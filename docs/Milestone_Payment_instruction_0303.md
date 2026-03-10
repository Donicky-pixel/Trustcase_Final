# 里程碑與金流 (Milestone & Payment) API 操作手冊

## 📌 概述
這份文件說明了已實作的 **里程碑 (Milestone)**、**資金託管 (Escrow)** 與 **藍新金流 (NewebPay)** 相關 API 端點。
里程碑是 TrustCase 交易流程的核心，涵蓋從建立、入金、交付、驗收到撥款的完整生命週期。

> **雙模式架構**：有 Supabase 連線時走 PostgreSQL，沒有連線時走 in-memory fallback。
> **藍新金流**：有設定 `NEWEBPAY_HASH_KEY` 時走真實 AES-256-CBC 加密串接，沒有時走 Mock 模式。

## 🔐 權限與身份驗證
所有端點均需要 Clerk JWT：
```http
Authorization: Bearer <Clerk_Session_Token>
```
不同操作對應不同角色：
- **業主 (Client)**：建立里程碑、入金、勾 Checklist、驗收、要求修改、提起爭議。
- **接案者 (Freelancer)**：提交交付物、提起爭議。

---

## 🛠 里程碑 CRUD 端點

### 1. 建立里程碑 (Create Milestone)
- **POST** `/api/v1/projects/{project_id}/milestones`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：為專案新增一個里程碑，狀態預設為 `pending`。`title` 與 `amount` 為必填。可附帶驗收 Checklist 項目。
- **Request Body 範例**：
```json
{
  "title": "Phase 1 — 後端 API 開發",
  "description": "完成所有 REST API endpoint 與單元測試",
  "amount": 30000,
  "due_date": "2026-04-15",
  "checklist": [
    "API endpoint 全部實作",
    "pytest 測試通過率 > 90%",
    "Swagger 文件完整"
  ]
}
```
- **Response 範例**：
```json
{
  "id": "ms_xxx",
  "project_id": "proj_abc123",
  "title": "Phase 1 — 後端 API 開發",
  "amount": 30000,
  "currency": "TWD",
  "status": "pending",
  "sequence": 1,
  "checklist": [
    { "item": "API endpoint 全部實作", "checked": false },
    { "item": "pytest 測試通過率 > 90%", "checked": false },
    { "item": "Swagger 文件完整", "checked": false }
  ],
  "created_at": "2026-03-03T12:00:00Z"
}
```

### 2. 列出專案里程碑 (List Milestones)
- **GET** `/api/v1/projects/{project_id}/milestones`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：列出指定專案的所有里程碑，依 `sequence` 排序。
- **Request Body**：無。

### 3. 取得單一里程碑 (Get Milestone)
- **GET** `/api/v1/milestones/{milestone_id}`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：取得里程碑詳細資訊，包含 Checklist 勾選狀態與交付物資訊。
- **Request Body**：無。

---

## 💰 入金與金流端點

### 4. 業主入金 (Fund Milestone)
- **POST** `/api/v1/milestones/{milestone_id}/fund`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：建立藍新 MPG 付款頁面。使用「授權模式」— 先佔額度不扣款，等驗收通過才正式請款。
  - **有藍新 credentials**：回傳真實 `checkout_url`，前端跳轉至藍新付款頁。
  - **沒有 credentials**：回傳 Mock URL。
- **Request Body**：無。
- **Response 範例**：
```json
{
  "payment_id": "pay_xxx",
  "order_no": "TXN_ms_xxx_1709500000",
  "checkout_url": "https://ccore.newebpay.com/MPG/...",
  "amount": 30000,
  "status": "pending"
}
```

### 5. 藍新背景通知 (Webhook — Notify)
- **POST** `/api/v1/webhooks/newebpay/notify`
- **權限要求**：無（藍新伺服器呼叫），不需 JWT。
- **說明**：藍新付款完成後的背景通知。系統會解密 `TradeInfo` (AES-256-CBC)、驗證 `TradeSha` (SHA-256)，並更新付款狀態。成功後里程碑狀態自動從 `pending` 變為 `funded`。
  - 必須回傳 HTTP 200，否則藍新會持續重試。
- **Request Body**：藍新標準 `application/x-www-form-urlencoded` 格式。

### 6. 藍新前端導向 (Return URL)
- **POST** `/api/v1/webhooks/newebpay/return`
- **權限要求**：無，不需 JWT。
- **說明**：付款完成後藍新會將使用者導回此 URL，系統解析狀態後 302 重導到前端結果頁。

### 7. 測試用模擬 Webhook
- **POST** `/api/v1/webhooks/newebpay/test`
- **權限要求**：無限制（僅限開發環境使用）。
- **說明**：模擬藍新 Callback，方便本地開發測試完整金流。
- **Request Body 範例**：
```json
{
  "MerchantOrderNo": "TXN_ms_xxx_1709500000",
  "Status": "SUCCESS",
  "TradeNo": "NP_20260303_001"
}
```

---

## 📦 交付與驗收端點

### 8. 接案者提交交付物 (Submit Delivery)
- **POST** `/api/v1/milestones/{milestone_id}/submit`
- **權限要求**：專案接案者，**必須**附帶 Clerk JWT。
- **說明**：接案者上傳交付物檔案資訊。提交後里程碑狀態變為 `submitted`（紅燈，等待驗收）。系統會記錄 `content_hash` (SHA-256) 作為交付物存證。
- **Request Body 範例**：
```json
{
  "file_url": "https://xxx.supabase.co/storage/v1/object/public/deliverables/api_v0.3.zip",
  "file_name": "trustcase_api_v0.3.zip",
  "file_size": 1048576,
  "content_hash": "a1b2c3d4e5f6...",
  "description": "TrustCase API v0.3.0 完成，81 個測試全數通過"
}
```

### 9. 業主勾選 Checklist (Update Checklist)
- **PATCH** `/api/v1/milestones/{milestone_id}/checklist`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：業主逐項勾選/取消 Checklist 項目。全部勾選後才能驗收 (approve)。
- **Request Body 範例**：
```json
{
  "item_index": 0,
  "checked": true
}
```
- **Response 範例**（勾選進度）：
```json
{
  "id": "ms_xxx",
  "status": "submitted",
  "checklist": [
    { "item": "API endpoint 全部實作", "checked": true },
    { "item": "pytest 測試通過率 > 90%", "checked": false },
    { "item": "Swagger 文件完整", "checked": false }
  ]
}
```

### 10. 業主驗收通過 (Approve — 請款 Capture)
- **POST** `/api/v1/milestones/{milestone_id}/approve`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：業主驗收通過，系統向藍新發送「請款 (Capture)」請求 — 這時才正式從信用卡扣款。Checklist 必須全部打勾才能 approve。
  - 狀態變為 `approved`。
  - 藍新 API: `POST /API/CreditCard/Close` (CloseType=1)。
- **Request Body**：無。

### 11. 要求修改 (Request Revision)
- **POST** `/api/v1/milestones/{milestone_id}/revision`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：業主對交付物不滿意，要求接案者修改。里程碑狀態回到 `funded`，Checklist 全部重置為未勾選。
- **Request Body 範例**：
```json
{
  "reason": "API 文件不完整，缺少 error response 範例"
}
```

### 12. 提起爭議 (Raise Dispute)
- **POST** `/api/v1/milestones/{milestone_id}/dispute`
- **權限要求**：業主或接案者，**必須**附帶 Clerk JWT。
- **說明**：任一方對當前狀態不滿意可提起爭議，狀態變為 `dispute`，交由平台仲裁。
- **Request Body 範例**：
```json
{
  "type": "quality",
  "description": "交付物與規格書不符，缺少三項核心功能",
  "evidence_urls": [
    "https://xxx.supabase.co/storage/v1/object/public/evidence/screenshot1.png"
  ]
}
```

---

## 💳 資金託管 (Escrow) 端點

### 13. 建立託管 (Create Escrow)
- **POST** `/api/v1/milestones/{milestone_id}/escrow`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：為里程碑建立託管帳戶，回傳 `checkout_url` 讓業主付款。
- **Request Body**：無。

### 14. 查看託管狀態 (Get Escrow)
- **GET** `/api/v1/escrow/{escrow_id}`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：查看指定託管帳戶的狀態與金額。

### 15. 釋放款項 (Release Escrow)
- **POST** `/api/v1/escrow/{escrow_id}/release`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：驗收通過後，業主確認釋放款項給接案者。

### 16. 退款 (Refund Escrow)
- **POST** `/api/v1/escrow/{escrow_id}/refund`
- **權限要求**：專案業主，**必須**附帶 Clerk JWT。
- **說明**：爭議處理後的退款操作。
- **Request Body 範例**：
```json
{
  "reason": "經平台仲裁，判定退還全額款項"
}
```

### 17. 查詢我的餘額 (Get My Balance)
- **GET** `/api/v1/users/me/escrow/balance`
- **權限要求**：已登入使用者，**必須**附帶 Clerk JWT。
- **說明**：查詢當前使用者的託管餘額。

---

## ⚙️ 里程碑狀態機

```
                        ┌── revision ──┐
                        ▼              │
pending ──▶ funded ──▶ submitted ──▶ approved ──▶ released
                        │
                        └──▶ dispute
```

| 狀態 | 觸發端點 | 說明 |
|------|---------|------|
| `pending` | `POST .../milestones` | 里程碑已建立，等待業主入金 |
| `funded` | Webhook notify (SUCCESS) | 藍新授權成功，佔額度但未扣款 |
| `submitted` | `POST .../submit` | 接案者已提交交付物（紅燈） |
| `approved` | `POST .../approve` | 業主驗收通過，藍新請款（正式扣款） |
| `released` | `POST .../release` | 款項釋放給接案者 |
| `dispute` | `POST .../dispute` | 任一方提起爭議，平台介入 |

> **💡 前端串接指南（金流完整流程）**：
> 1. 業主建立里程碑 → `POST /projects/{id}/milestones`
> 2. 業主點「付款」→ `POST /milestones/{id}/fund` → 取得 `checkout_url` → 前端跳轉
> 3. 使用者在藍新頁面完成付款 → 藍新 Notify Webhook → 狀態變 `funded`
> 4. 接案者上傳交付物 → `POST /milestones/{id}/submit` → 狀態變 `submitted`
> 5. 業主逐項驗收 → `PATCH /milestones/{id}/checklist` (逐項勾選)
> 6. 全部綠燈後驗收 → `POST /milestones/{id}/approve` → 藍新請款 → 狀態變 `approved`
