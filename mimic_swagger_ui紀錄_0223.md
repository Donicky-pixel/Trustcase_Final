# Mimic Swagger UI 與專案路由實作與更新紀錄 (2026-02-23)

本次開發主要針對 `src/pages/auth/mimic_swagger_ui.tsx` 的建置、整合 Clerk 登入機制，以及串接並測試所有的 Project CRUD 與 Status Machine (狀態機) 各個環節。

## 1. 建立前端基礎路由與認證
- 在 `src/main.tsx` 及 `src/App.tsx` 中引入 `react-router-dom` 以及 `@clerk/clerk-react`，以提供前端頁面切換與身分驗證支援。
- 原本 Vite 預設的首頁轉而導向 `/auth/swagger`，並保留既有的 Login、Register 頁面。

## 2. 實作 Mimic Swagger UI
- 在 `/auth/swagger` (`src/pages/auth/mimic_swagger_ui.tsx`) 開發類似 Swagger UI / Postman 的手動測試介面。
- 介面會在初始化 API 請求前，呼叫 `useAuth().getToken()` 動態取得最新的 Clerk JWT，並放置於 Request Header 中，自動攜帶使用者授權憑證直接打後端 API。
- 介面提供對應不同 HTTP Method 的快捷按鈕（GET, POST, PATCH 等）。

## 3. 使用者自動同步 (Sync to DB) 與身分切換
- **問題背景**：本機開發時不好測試 Clerk 的 Webhook (`user.created`)，需要手動補足使用者在資料庫中的存在感以便操作。
- **後端新增 (`app/api/v1/users.py`)**： 
  - `POST /users/sync`：以 Clerk Token 中的資訊主動將登入者資料寫入 Supabase 的 `users` 表格，解決 `userid` 找不到的 FK/權限問題。
  - `PATCH /users/identity`：提供使用者改變自身在資料庫中的 `identity_type`。
- **前端實作**：在 Swagger UI 中加入 "Identity Management" 區塊。進到頁面會自動呼叫 Sync，且可以從下拉選單直接切換身分 (Client / Freelancer / Hybrid)。藉此測試 API 權限阻擋（如 freelancer 若調用專屬業主的 `create_draft` 將被回傳 403 Forbidden）。

## 4. 專案 API (Projects API) 的改寫及狀態機功能整合
修改了 `app/api/v1/projects.py`，使之與前端的 Mimic Swagger UI 對齊，完成了一系列基於不同身分 (Client/Freelancer) 所操作的專案狀態（Draft -> Published -> Negotiating -> Active -> Completed/Cancelled）及 Quote 功能。

後端的主要調整如下（結合 `api.v1.deps` 的權限檢查機制）：
- `POST /projects`：限定 Client 或 Hybrid。如果請求的 payload 未含 `client_id`，自動補上當前登入者的 `id`。
- `POST /projects/{id}/publish`：限定 Client，將草稿狀態推至 Published。
- `POST /projects/{id}/quotes/{qid}/shortlist`：限定 Client，挑選報價。
- `POST /projects/{id}/quotes/{qid}/accept`：限定 Client，接受報價並把專案狀態變更為 Negotiating。
- `POST /projects/{id}/assign`：寫入指派的使用者（freelancer_id 或 team_id），並順勢變更進度為 Active。
- `POST /projects/{id}/complete`：傳入結案評分 (`completion_score`)，將案件標記為 Completed 並紀錄。
- `POST /projects/{id}/close`：用來取消關閉專案。

## 5. UI 上測試專案操作的區塊
配合後端增加的 API 手部測試需要，在 UI 補充了：
- **Quote ID** 輸入框。
- 「State Transitions」操作按鈕區：
  - **Shortlist Bid** (`/projects/{id}/quotes/{qid}/shortlist`)
  - **Accept -> Negotiating** (`/projects/{id}/quotes/{qid}/accept`)
  - **Assign -> Active** (`/projects/{id}/assign`)
  - **Complete** (`/projects/{id}/complete`)

## 總結
本階段已經完成了前端 Clerk auth jwt 發放的順利對接、使用者資料手動同步寫庫，以及模擬出整套專案狀態推進（包含身份校驗）的操作介面；使得後續對於複雜商業邏輯與狀態機遷移的 API 驗證變得非常方便且視覺化。
