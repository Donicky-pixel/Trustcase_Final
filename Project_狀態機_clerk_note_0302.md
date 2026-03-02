# TrustCase 狀態機與 Clerk 雙重身份整合筆記 (2026-02-23)

本筆記記錄了根據 `狀態機note_0221.md` 的待辦事項，以及 `dual_identity_control.md` 計畫書所進行的開發與整合成果。

## 1. 狀態機功能補齊 (Project State Machine)

解決了原先 `狀態機note_0221.md` 中提到「`COMPLETED` (完成) 的觸發與撥款」的待辦事項：

*   **新增 API 端點**：`POST /api/v1/projects/{id}/complete`。
*   **狀態轉移**：成功實作了從 `ACTIVE` 轉換至 `COMPLETED` 的邏輯。此轉換為最終狀態，一旦完成即不可修改。
*   **案主評分機制**：在觸發 `completed` 的同時，強制要求案主在 Request Body 提供 `completion_score` (1-5分)，並會一併記錄 `actual_end_date` 到資料庫的 `projects` 資料表中。
*   **報價階段狀態連動 (Quote Integration)**：
    *   **進入洽談 (Shortlist)**：當案主將某份報價狀態設為 `shortlisted` (候選) 時，會連帶推動專案進入 `NEGOTIATING` 狀態。
    *   **接受報價 (Accept)**：將接受報價 API 狀態推進直接改為 `ACTIVE` (正式啟動)，寫入 `accepted_quote_id` 並移除了多餘的指派端點。我們也在專案的合法轉移表中補上了 `PUBLISHED` 直接轉為 `ACTIVE` 的順暢路徑。
*   **事件廣播**：狀態改變時會觸發 Event Bus 廣播 `project_status_changed` 事件，此事件的掛載點保留給未來金流模組（Payment Service）觸發 Escrow 資金解凍使用。

---

## 2. 雙重身份權限控制 (Dual Identity Control) 實作

基於系統存在 **案主 (Client)** 與 **接案者 (Freelancer)** 的區分，我們實作了混合查驗機制。

*   **身份設計 (IdentityType)**：
    *   `client`：僅能發包專案。
    *   `freelancer`：僅能接案/投遞報價。
    *   `hybrid`：雙修身份，可發案也可接案。
*   **依賴檢查 (`app/api/v1/deps.py`)**：
    *   `verify_clerk_token`：透過 `PyJWKClient` 自動抓取 Clerk 的 JWKS 公鑰解析並驗證 JWT Token 的正確性與有效期限。
    *   `get_current_user`：利用驗證後的 Clerk ID 查詢後端資料庫的 `users` 記錄，確立其身份型態。
    *   `require_client`：針對如「建立專案」、「完成專案」等 API 設下攔截點，僅允許 `client` 與 `hybrid` 存取。
    *   `require_freelancer`：針對如「提交報價」等 API 設下攔截點，僅允許 `freelancer` 與 `hybrid` 存取。

---

## 3. Clerk Webhook 資料同步

為確保第三方認證平台 (Clerk) 的使用者與後端資料庫 (`users` 表) 能夠即時對齊，我們實作了 Webhook 接收端點。

*   **端點**：`POST /api/v1/webhooks/clerk`。
*   **簽章驗證**：強制要求來源標註合法的 `svix` 簽章，以確保推播資料真的是來自於 Clerk 官方伺服器，避免惡意注入。
*   **同步邏輯**：
    *   `user.created`：抓取主要信箱、姓名、大頭貼，寫入 Supabase `users` 表中，未經操作預設綁定為 `client` 身份與 `unverified` (KYC未驗證)。
    *   `user.updated`：當使用者在 Clerk 更改個資，後端會同步更新。
    *   `user.deleted`：不會實體刪除列，而是利用 Soft Delete 機制將 `is_active` 設為 false，並押上 `deleted_at` 復用紀錄。
