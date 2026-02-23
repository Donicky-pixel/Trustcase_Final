這是一份針對 FastAPI 專案所擬定的**「雙重身份權限控制系統」執行計畫書**。

本計畫專注於後端邏輯，利用現有的 `users` 資料表結構與 `identity_type` 欄位，透過 FastAPI 的 `Depends` 機制實作細粒度的權限控管。

---

# 接案系統：後端身份權限控制執行計畫 (Backend Only)

## 1. 核心設計理念
*   **Single Source of Truth**: 以資料庫中的 `users.identity_type` 為最終權限判斷依據。
*   **Identity Types**: 
    *   `client`: 僅能發案。
    *   `freelancer`: 僅能接案。
    *   `hybrid`: 具備雙重身份，可發案也可接案。
*   **Decoupled Logic**: 將「身分檢查」與「業務邏輯」解耦，API 進入點僅需宣告依賴。

---

## 2. 模組化開發步驟

### 第一階段：基礎設施與模型同步 (Models & Schemas)
*   **[models/user.py]**: 實作 SQLAlchemy 模型，對應 SQL 中的 `identity_type_enum` 與 `users` 表。
*   **[schemas/user.py]**: 定義 `UserRead` Pydantic 模型，包含 `identity_type` 欄位。
*   **[core/auth.py]**: 實作 Clerk JWT 驗證邏輯，解析 `clerk_user_id`。

### 第二階段：身份驗證依賴項 (Dependencies)
在 `api/v1/deps.py` (建議新建) 實作以下層級的依賴函式：

1.  **`get_current_user`**: 
    *   從 Clerk Token 取得 `clerk_user_id`。
    *   從資料庫查詢對應的 `User` 物件。
    *   若找不到使用者，則拋出 401。
2.  **`require_client`**: 
    *   依賴 `get_current_user`。
    *   檢查 `identity_type` 是否為 `client` 或 `hybrid`。
    *   若不符合，拋出 403 Forbidden（提示：請切換為業主身份）。
3.  **`require_freelancer`**: 
    *   依賴 `get_current_user`。
    *   檢查 `identity_type` 是否為 `freelancer` 或 `hybrid`。
    *   若不符合，拋出 403 Forbidden（提示：請申請成為接案人）。

---

## 3. API 權限矩陣配置 (針對 `projects.py`)

根據你的 API 列表，配置對應的依賴注入：

| API 路徑 | 功能 | 所需身份 | 依賴項注入 |
| :--- | :--- | :--- | :--- |
| `POST /projects` | 建立專案草稿 | Client / Hybrid | `Depends(require_client)` |
| `GET /projects` | 列出所有專案 | None (公開) | `Optional[get_current_user]` |
| `PATCH /projects/{id}` | 更新專案 | Client (Own) | `Depends(require_client)` |
| `DELETE /projects/{id}`| 刪除專案 | Client (Own) | `Depends(require_client)` |
| `POST /.../publish` | 發布專案 | Client (Own) | `Depends(require_client)` |
| `POST /.../assign` | 指派接案者 | Client (Own) | `Depends(require_client)` |
| `POST /.../complete` | 完成專案 | Client (Own) | `Depends(require_client)` |
| `GET /.../quotes` | 查看報價 | Client (Own) | `Depends(require_client)` |
| `POST /.../quotes` | 提交報價 | Freelancer / Hybrid | `Depends(require_freelancer)` |
| `POST /.../accept` | 接受報價 | Client (Own) | `Depends(require_client)` |

---

## 4. 身份轉換與升級邏輯 (User Service)

在 `services/user_service.py` 處理身份變更的業務邏輯：

1.  **升級為接案人 (`become_freelancer`)**:
    *   接收 `user_id`。
    *   若目前為 `client` -> 更新 `identity_type` 為 `hybrid`。
    *   若目前為 `unverified` -> 更新為 `freelancer`。
2.  **升級為業主 (`become_client`)**:
    *   接收 `user_id`。
    *   若目前為 `freelancer` -> 更新 `identity_type` 為 `hybrid`。
3.  **Metadata 同步**:
    *   每當 `identity_type` 變更時，調用 Clerk Backend SDK 更新 `publicMetadata`，讓前端能即時得知狀態變更。

---

## 5. 後續擴展考量 (P1/P2)

*   **擁有者檢查 (Ownership Check)**: 
    *   即使是 Client，也不能修改別人的 Project。
    *   需在 `project_service` 內額外檢查 `project.client_id == current_user.id`。
*   **KYC 狀態連動**: 
    *   在 `require_freelancer` 中額外判斷 `kyc_status == 'verified'`，強制要求接案前必須通過審核。
*   **Identity 狀態機**: 
    *   若身分變更有審核期，則需在 `users` 表增加一個 `pending_identity_type` 欄位。

---

## 6. 預期資料流 (以「建立專案」為例)

1.  **Request**: 前端發送 `POST /projects` 並帶上 Clerk JWT。
2.  **Auth**: `deps.py` 解析 Token，從 DB 抓取 User 紀錄。
3.  **Verify**: `require_client` 檢查 `identity_type` 是否在 `['client', 'hybrid']` 之中。
4.  **Process**: 若通過，進入 `project_service.create_project`。
5.  **Error**: 若不通過（例如該用戶僅是 `freelancer`），回傳 `403 Forbidden: "Insufficient permissions"`。

---

### 文件結尾：實作優先順序
1.  **P0**: 實作 `deps.py` 中的 `require_client` 並掛載到 `POST /projects`。
2.  **P0**: 實作身份檢查邏輯，確保 Hybrid 身份在兩邊都能通行。
3.  **P1**: 實作 `user_service` 處理 `identity_type` 從 `client` 轉變為 `hybrid` 的邏輯。