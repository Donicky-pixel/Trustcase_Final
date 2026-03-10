# 📝 TrustCase 專案技術與業務介紹 (面試準備指南)

這份文件旨在協助您深入了解 **TrustCase** 專案的核心架構、技術細節與業務流程，為面試提供完整的技術背書。

---

## 1. 專案核心定位 (Project Overview)
**TrustCase** 是一個 AI 驅動的「軟體交付託管平台」。
*   **核心痛點**：解決外包市場中「需求模糊導致爭議」與「資金支付缺乏信任」的兩大問題。
*   **核心價值**：
    *   **AI 需求規格化**：透過 AI Agent 將模糊想法轉化為可執行的技術規格書。
    *   **里程碑託管保護**：利用「授權 -> 驗收 -> 請款」的金流機制，確保業主資金安全與接案者報酬保障。

---

## 2. 技術架構與工具棧 (Technical Stack)
專案採用現代化、非同步的後端架構，確保系統的高擴展性與安全性。

| 技術類別 | 選用的技術 | 核心理由 (面試亮點) |
| :--- | :--- | :--- |
| **後端框架** | `FastAPI (Python 3.12+)` | 基於非同步 (Async/Await) 特性，適合高併發 I/O (如頻繁調用外部 AI/金流 API)。 |
| **資料校驗** | `Pydantic v2` | 提供嚴格的 Schema 驗證，確保 AI 輸出的 JSON 資料結構正確。 |
| **資料庫/認證** | `Supabase (PostgreSQL)` | 利用 Row Level Security (RLS) 實現細粒度的資料存取控制，並提供即時數據同步。 |
| **AI 引擎** | `OpenAI GPT-4o` | 使用 JSON Mode 確保輸出結構化的需求文件 (Specs)。 |
| **金流系統** | `Newebpay (藍新金流)` | 實現「預授權 (Authorize)」與「請款 (Capture)」分離，符合託管交易場景。 |
| **架構模式** | `Service Pattern + Event Bus` | 業務邏輯與 API 路由解耦；利用事件驅動處理審計日誌 (Audit Log) 等副流程。 |

---

## 3. 核心業務流程 (Business Flow)

### A. AI 規格化階段 (Intake & Spec)
1.  **用戶輸入**：業主輸入簡單的專案描述。
2.  **AI 分析**：`IntakeService` 調用 OpenAI API，分析功能模組、建議技術棧、估算時程及預算。
3.  **規格生成**：系統生成結構化的 `Spec` 物件，作為後續簽署合約的基礎。

### B. 里程碑與託管階段 (Escrow & Milestone)
1.  **合約建立**：基於 Spec 內容生成 `Contract` 並定義多個 `Milestone` (里程碑)。
2.  **資金入金 (Auth)**：業主付款時，調用藍新金流進行「信用卡預授權」，此時資金尚未撥付，但額度已被佔用。
3.  **交付與驗收**：接案者提交 `Deliverable`；業主審核通過後觸發驗收。
4.  **請款撥付 (Capture)**：系統自動調用藍新 `Close API` 進行請款，完成資金撥付。

---

## 4. 關鍵技術實現細節 (Deep Dive)

### 💡 事件驅動架構 (Event-Driven Architecture)
系統內部實現了一個輕量級的 `Event Bus` (`app/core/event_bus.py`)。
*   當專案狀態變更或里程碑完成時，系統會發送事件。
*   `Audit Handler` 訂閱這些事件，在不影響主交易性能的情況下，異步記錄完整的審計日誌。

### 🛡️ 安全性設計 (Security)
*   **金流安全**：不存儲任何信用卡敏感資訊，完全透過藍新 MPG (Multi Payment Gateway) 進行跳轉支付與回傳 Webhook。
*   **資料隔離**：使用 Supabase RLS 策略，確保使用者只能訪問與自己合約相關的資料。

### 🧩 容錯機制 (Resilience)
*   **AI Fallback**：如果 OpenAI API 無法正常工作，`IntakeService` 內建了基於關鍵字匹配的模板機制，確保基本功能不中斷。
*   **Webhook 校驗**：針對藍新金流回傳的 Webhook，使用 SHA256 加密 Hash 校驗，防止惡意攻擊偽造付款成功資訊。

---

## 5. 面試常見問題與回答建議 (Q&A)

**Q: 為什麼不在 API Router 直接寫業務邏輯，而要多一層 Service 層？**
> **A:** 這是為了遵循「單一職責原則 (SRP)」。Service 層負責純粹的業務邏輯，API 層只負責處理 HTTP Request 和 Response。這樣做有利於進行單元測試 (Unit Testing)，且未來如果要改用其他通訊協議 (如 gRPC)，業務邏輯層不需要重寫。

**Q: 處理金流 Webhook 時，如何防止重複請款 (Idempotency)？**
> **A:** 我們在資料庫中對交易編號 (MerchantOrderNo) 設置了唯一約束。當接收到 Webhook 時，系統會先檢查該訂單狀態。如果狀態已更新，則直接忽略重複的回傳，確保交易的等冪性。

**Q: 如何監控系統的健康狀況？**
> **A:** 專案內建了 `/api/v1/health` 端口，會自動檢查與資料庫的連線狀態。同時，我們透過 `logging` 模組紀錄關鍵流程，並在 `main.py` 中設置了全域 Exception Handler 來捕捉非預期錯誤。

---

祝您面試順利！如果您需要針對特定的程式碼片段做更深入的講解，隨時告訴我。
