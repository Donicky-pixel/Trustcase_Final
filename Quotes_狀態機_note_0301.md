# TrustCase Quotes 狀態機與整合筆記 (2026-03)

本筆記記錄了 Quotes 報價模組的狀態機設計，與對應的邏輯整合。

## 1. 狀態機定義 (Quote State Machine)

我們引入了 `QuoteStatus` Enum 來規範 `quotes` 表的 `status` 變更。
依據合法的操作與實務需求，報價的狀態如下：

*   **`draft`**: (尚未對外開放) 接案者正在擬備的報價草稿。
*   **`submitted`**: 接案者送出報價後的第一個狀態，也是目前實作中 Submit Quote 的預設狀態。
*   **`viewed`**: 案主已經打開看過這份報價。
*   **`shortlisted`**: 案主將這份報價加入候選名單，可能準備進行進一步洽談。
*   **`accepted`**: 案主正式接受了這份報價。這是一個**終止狀態**。
*   **`rejected`**: 案主拒絕了這份報價。這是一個**終止狀態**。
*   **`withdrawn`**: 接案者主動撤回了這份報價。這是一個**終止狀態**。

---

## 2. 合法轉移表 (Transition Map)

系統使用嚴格的轉換對照表保護商業邏輯（避免狀態亂跳），以下是可以轉換的合法路線：

*   **`DRAFT`** -> `SUBMITTED`, `WITHDRAWN`
*   **`SUBMITTED`** -> `VIEWED`, `SHORTLISTED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`
*   **`VIEWED`** -> `SHORTLISTED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`
*   **`SHORTLISTED`** -> `ACCEPTED`, `REJECTED`, `WITHDRAWN`
*   **`ACCEPTED`**, **`REJECTED`**, **`WITHDRAWN`** -> 無法再轉換至其他狀態 (終端)。

這些轉移邏輯封裝在 `models/quote_state.py` 的 `is_valid_transition` 函式中，當案主（或未來的接案者）透過 `/status` API 更新狀態時，必定會先經過此函式的驗證。

---

## 3. 與 Project State Machine 專案狀態機的連動

*   **專案關聯**：報價 (`quotes`) 是隨附於專案 (`projects`) 的子資源。
*   **接受報價 (Accept Quote) 邏輯**：
    *   當 Client 呼叫 `PATCH /quotes/{quote_id}/status` 並傳入 `status: "accepted"` 時，不僅 `quotes.status` 即刻變成 `accepted`，後端服務 `quote_service.py` 內會將這個 `quote_id` 寫入到對應的 `projects.accepted_quote_id` 中，留下官方契約關聯。
    *   原先在單一檔案時的硬派耦合（例如 Accept 報價會順便將 Project 變更為 ACTIVE）目前將職責稍微分開，此操作代表商業邏輯上的「成案準備」，如果要將專案立即驅動至 `ACTIVE` 也可以透過觸發 Project Service 的 update 來連動（目前 API 路由內已埋有這段連動）。

---

## 4. 防範 Supabase Unhandled Exception (CORS 問題)

為了避免 `supabase-python` 發生類似「違反 Constraint (`check_violation`)」 或「資料驗證失敗」時自動拋出未處理例外，導致 FastAPI 產生 HTTP 500 而被瀏覽器視為 CORS Error：
*   **`_handle_supabase_error`**：在 `QuoteService` 中實作了此封裝函式。只要捕捉到資料庫層級的 Exception (尤其是 PostgREST 的 Error)，便轉換為附帶友善訊息的 `raise HTTPException(status_code=400)`，這將維持 CORS 封包標頭的完整性，不被 FastAPI Default HTTP500 的空 Error 截斷，幫助前端可以正確讀取錯誤來提示使用者。
