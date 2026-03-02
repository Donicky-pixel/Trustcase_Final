# TrustCase API Backend

> AI 驅動的軟體交付託管平台 — 後端 API

## 概覽

TrustCase 是一個專為台灣自由接案市場設計的專案交付託管平台。透過 AI 規格生成、里程碑狀態機、藍新金流託管、SHA-256 防篡改審計，解決「付了錢拿不到東西」或「做了東西拿不到錢」的信任問題。

### 核心功能

| 模組 | 說明 | 負責人 |
|------|------|--------|
| 專案管理 | CRUD + 狀態機 + 發布/關閉/完成 | ZiPing |
| 報價系統 | 接案者報價 + 業主審核 | ZiPing |
| 使用者系統 | Clerk 認證 + 雙重身份 (Client/Freelancer/Hybrid) | ZiPing |
| AI 規格生成 | GPT-4o 需求分析 → User Story + 驗收標準 | bai0821 |
| 合約簽署 | 雙方電子簽 + SHA-256 內容存證 | bai0821 |
| 里程碑管理 | 建立/入金/交付/驗收完整流程 | bai0821 |
| 藍新金流 | AES-256-CBC 加密 MPG 串接 (授權/請款/退款) | bai0821 |
| 檔案上傳 | Supabase Storage + 簽名下載 URL | bai0821 |
| 審計日誌 | 全操作記錄 + 防篡改 Hash 驗證 | bai0821 |

---

## 技術架構

```
FastAPI 0.115  ─── Python 3.12+
    │
    ├── Clerk        (認證 JWT 驗證)
    ├── Supabase     (PostgreSQL + Storage)
    ├── 藍新金流      (AES-256-CBC MPG 信用卡/ATM)
    └── OpenAI       (GPT-4o 規格生成)
```

### 雙模式架構

所有 service 支援**自動降級**：

- **有 Supabase 連線** → 走 PostgreSQL 讀寫
- **沒有連線** → 走 in-memory fallback（開發/測試用）

零配置切換，設好 `.env` 就自動升級，不用改一行 code。

---

## 目錄結構

```
trustcase/
├── app/
│   ├── main.py                    # FastAPI 入口 (13 個 Router)
│   ├── api/v1/
│   │   ├── health.py              # 健康檢查
│   │   ├── projects.py            # 專案 CRUD          (ZiPing)
│   │   ├── quotes.py              # 報價管理            (ZiPing)
│   │   ├── users.py               # 使用者同步/身份切換  (ZiPing)
│   │   ├── webhooks.py            # Clerk Webhook       (ZiPing)
│   │   ├── specs.py               # AI 規格生成         (bai0821)
│   │   ├── contracts.py           # 合約簽署            (bai0821)
│   │   ├── milestones.py          # 里程碑 + 狀態機     (bai0821)
│   │   ├── intake.py              # AI 需求分析         (bai0821)
│   │   ├── escrow.py              # 資金託管            (bai0821)
│   │   ├── deliverables.py        # 交付物上傳          (bai0821)
│   │   ├── files.py               # 檔案管理            (bai0821)
│   │   ├── webhooks_payment.py    # 藍新 Callback       (bai0821)
│   │   └── deps.py                # Auth 依賴注入
│   ├── core/
│   │   ├── auth.py                # Clerk JWT 驗證
│   │   ├── config.py              # Settings (pydantic-settings)
│   │   ├── database.py            # Supabase 連線 + is_connected()
│   │   ├── errors.py              # 結構化錯誤 (400/401/403/404/409/422/429)
│   │   ├── event_bus.py           # 事件匯流排
│   │   └── types.py               # 狀態機 Enum
│   ├── models/
│   │   ├── user.py                # IdentityType Enum
│   │   ├── project_state.py       # 專案狀態機
│   │   └── quote_state.py         # 報價狀態機
│   ├── schemas/
│   │   ├── common.py              # Milestone/Spec/Contract Pydantic Models
│   │   ├── project.py             # Project Pydantic Models
│   │   ├── quote.py               # Quote Pydantic Models
│   │   ├── user.py                # User Pydantic Models
│   │   └── job.py                 # Job Pydantic Models
│   └── services/
│       ├── project_service.py     # 專案邏輯            (ZiPing)
│       ├── project.py             # 專案 helpers        (ZiPing)
│       ├── quote_service.py       # 報價邏輯            (ZiPing)
│       ├── handlers.py            # Event handlers      (ZiPing)
│       ├── spec.py                # AI 規格生成         (bai0821)
│       ├── intake.py              # AI 需求分析         (bai0821)
│       ├── contract.py            # 合約 + 雙方簽署     (bai0821)
│       ├── milestone.py           # 里程碑狀態機        (bai0821)
│       ├── escrow.py              # 資金託管            (bai0821)
│       ├── newebpay.py            # 藍新金流 AES 串接   (bai0821)
│       ├── deliverable.py         # 交付物 SHA-256 驗證 (bai0821)
│       ├── file.py                # Supabase Storage    (bai0821)
│       └── audit.py               # 審計日誌 + 防篡改   (bai0821)
├── supabase/
│   └── migrations/                # 12 個 SQL migration
├── tests/
│   ├── conftest.py                # pytest fixtures
│   ├── test_batch1_spec.py        # AI 規格 (20 cases)
│   ├── test_batch2_milestone_escrow.py  # 狀態機 (21 cases)
│   ├── test_batch3_contract_audit_deliverable.py  # 合約/審計 (21 cases)
│   ├── test_batch4_newebpay_file.py  # 金流/檔案 (19 cases)
│   ├── smoke_payment_flow.py      # 金流煙霧測試
│   └── TEST_PLAN.md               # 測試計畫
├── .env.example
├── requirements.txt
├── pytest.ini
└── TrustCase_TestPlan.docx        # 正式測試文件
```

---

## 快速開始

### 1. 安裝

```bash
git clone https://github.com/benben83922/trustcase.git
cd trustcase
git checkout trustcase_backend_dev

python -m venv venv
source venv/bin/activate         # Mac/Linux
# venv\Scripts\activate          # Windows

pip install -r requirements.txt
```

### 2. 環境設定

```bash
cp .env.example .env
```

最小啟動（不需任何外部服務）：

```env
DEBUG=true
```

完整啟動：

```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...

# Clerk
CLERK_SECRET_KEY=sk_test_...

# 藍新金流 (測試環境)
NEWEBPAY_MERCHANT_ID=your_merchant_id
NEWEBPAY_HASH_KEY=your_hash_key
NEWEBPAY_HASH_IV=your_hash_iv
NEWEBPAY_API_URL=https://ccore.newebpay.com

# OpenAI
OPENAI_API_KEY=sk-...
```

### 3. 啟動

```bash
cd app
uvicorn main:app --reload --port 8000
```

打開 http://localhost:8000/api/docs 看 Swagger UI。

### 4. 跑測試

```bash
# 全部 81 個測試 (不需要任何外部服務)
pytest -v

# 金流煙霧測試
python tests/smoke_payment_flow.py
```

---

## API Endpoints

### 系統

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/health` | 健康檢查 |
| GET | `/api/v1/version` | 版本資訊 |

### 專案管理 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects` | 建立專案 (草稿) |
| POST | `/api/v1/projects/direct-publish` | 建立並直接發布 |
| GET | `/api/v1/projects` | 列出專案 (分頁) |
| GET | `/api/v1/projects/{id}` | 取得單一專案 |
| PATCH | `/api/v1/projects/{id}` | 更新專案 |
| DELETE | `/api/v1/projects/{id}` | 刪除專案 |
| POST | `/api/v1/projects/{id}/publish` | 發布專案 |
| POST | `/api/v1/projects/{id}/close` | 關閉專案 |
| POST | `/api/v1/projects/{id}/complete` | 完成專案 |

### 報價系統 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects/{id}/quotes` | 接案者提交報價 |
| GET | `/api/v1/projects/{id}/quotes` | 列出報價 |
| PATCH | `/api/v1/projects/{id}/quotes/{qid}/status` | 審核報價 |

### 使用者 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/users/sync` | Clerk 同步使用者 |
| PATCH | `/api/v1/users/identity` | 切換身份 |
| POST | `/api/v1/webhooks/clerk` | Clerk Webhook |

### AI 規格生成 (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/ai/generate-spec` | GPT-4o 生成規格書 |
| POST | `/api/v1/specs/{id}/confirm` | 確認規格書 |
| GET | `/api/v1/projects/{id}/spec` | 取得規格書 |
| POST | `/api/v1/specs/chat` | 需求對話 |
| POST | `/api/v1/specs/estimate` | 報價估算 |
| POST | `/api/v1/ai/intake` | AI 需求分析 |
| GET | `/api/v1/ai/intake/{id}` | 取得分析結果 |
| POST | `/api/v1/ai/intake/apply` | 一鍵建立專案 |

### 合約 (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects/{id}/contract` | 生成合約 |
| POST | `/api/v1/contracts/{id}/sign` | 簽署合約 |
| GET | `/api/v1/contracts/{id}` | 查看合約 |
| GET | `/api/v1/users/me/contracts` | 我的合約列表 |

### 里程碑 + 金流 (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects/{id}/milestones` | 建立里程碑 |
| GET | `/api/v1/projects/{id}/milestones` | 列出里程碑 |
| GET | `/api/v1/milestones/{id}` | 取得里程碑 |
| POST | `/api/v1/milestones/{id}/fund` | 入金 (藍新 MPG) |
| POST | `/api/v1/milestones/{id}/submit` | 提交交付物 |
| PATCH | `/api/v1/milestones/{id}/checklist` | 勾選驗收項目 |
| POST | `/api/v1/milestones/{id}/approve` | 驗收通過 (請款) |
| POST | `/api/v1/milestones/{id}/revision` | 要求修改 |
| POST | `/api/v1/milestones/{id}/dispute` | 提起爭議 |

### 資金託管 (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/milestones/{id}/escrow` | 建立託管 |
| GET | `/api/v1/escrow/{id}` | 查看託管狀態 |
| POST | `/api/v1/escrow/{id}/release` | 釋放款項 |
| POST | `/api/v1/escrow/{id}/refund` | 退款 |
| GET | `/api/v1/users/me/escrow/balance` | 我的餘額 |

### 檔案 + 交付物 (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/files/upload` | 上傳檔案 |
| GET | `/api/v1/files/{id}` | 取得檔案資訊 |
| GET | `/api/v1/deliverables/{id}` | 取得交付物 |
| GET | `/api/v1/deliverables/{id}/verify` | SHA-256 防篡改驗證 |
| GET | `/api/v1/milestones/{id}/deliverables` | 列出交付物 |

### 金流 Webhook (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/webhooks/newebpay/notify` | 藍新背景通知 |
| POST | `/api/v1/webhooks/newebpay/return` | 藍新前端導向 |
| POST | `/api/v1/webhooks/newebpay/test` | 測試用模擬 Webhook |

### 審計 (bai0821)

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/projects/{id}/audit-logs` | 查看操作日誌 |

---

## 里程碑狀態機

```
                        ┌── revision ──┐
                        ▼              │
pending ──▶ funded ──▶ submitted ──▶ approved ──▶ released
                        │
                        └──▶ dispute
```

| 狀態 | 觸發條件 | 說明 |
|------|---------|------|
| pending | 建立里程碑 | 等待業主入金 |
| funded | 藍新授權成功 | 佔額度，未扣款 |
| submitted | 接案者上傳交付物 | 紅燈，等待驗收 |
| approved | 業主勾完 checklist + approve | 藍新請款 (正式扣款) |
| released | escrow release | 款項匯給接案者 |
| dispute | 任一方提起爭議 | 平台介入仲裁 |

---

## 藍新金流串接

| 階段 | 模式 | 說明 |
|------|------|------|
| 沒有 credentials | Mock | 回傳假 checkout URL，本地開發用 |
| 有 credentials | 真實加密 | AES-256-CBC 加密 TradeInfo + SHA256 TradeSha |

藍新 MPG 流程：

```
前端 POST form_data → 藍新付款頁 → 付款
                                      │
  ┌─────────────── NotifyURL ◀────────┘
  │                (背景通知)
  ▼
API 解密 TradeInfo → 驗證 TradeSha → 更新付款狀態 → 回傳 200

驗收通過 → POST /API/CreditCard/Close (CloseType=1 請款)
爭議退款 → POST /API/CreditCard/Close (CloseType=2 退款)
```

---

## 資料庫

### Supabase 表格

ZiPing 建立的基礎表格：

| 表格 | 說明 |
|------|------|
| users | 使用者 (Clerk 同步) |
| projects | 專案 |
| quotes | 報價 |
| milestones | 里程碑 |
| milestone_deliveries | 交付物 |

bai0821 新增的表格 (需跑 migration)：

| 表格 | 說明 | Migration |
|------|------|-----------|
| contracts | 合約 + 雙方簽署 | `20260302_contracts_audit_logs.sql` |
| audit_logs | 審計日誌 + 防篡改 Hash | `20260302_contracts_audit_logs.sql` |
| files | 檔案 metadata | `20260302_files.sql` |

### 跑 Migration

在 Supabase SQL Editor 依序執行：

```
supabase/migrations/20260302_contracts_audit_logs.sql
supabase/migrations/20260302_files.sql
```

---

## 測試

### 測試覆蓋

| 測試檔 | Service | Cases | 涵蓋 |
|--------|---------|-------|------|
| test_batch1_spec.py | spec.py | 20 | generate / confirm / chat / estimate |
| test_batch2_milestone_escrow.py | milestone.py + escrow.py | 21 | 完整狀態機 + 資金託管 |
| test_batch3_contract_audit_deliverable.py | contract + audit + deliverable | 21 | 簽署 / 防篡改 / 交付 |
| test_batch4_newebpay_file.py | newebpay.py + file.py | 19 | 金流 / 檔案上傳 |
| **Total** | | **81** | |

### 執行

```bash
# 全部跑 (不需外部服務，< 1 秒)
pytest -v

# 單一批次
pytest tests/test_batch2_milestone_escrow.py -v

# 金流煙霧測試 (互動式)
python tests/smoke_payment_flow.py
```

---

## 團隊分工

| 成員 | 負責範圍 |
|------|---------|
| **ZiPing** | 專案 CRUD、報價系統、Clerk 認證、使用者管理、Supabase 基礎表格、專案/報價狀態機 |
| **bai0821** | AI 規格生成、合約簽署、里程碑狀態機、藍新金流串接、檔案上傳、審計日誌、Supabase 雙模式、全部測試 |

---

## License

Private — TrustCase Team
