# TrustCase

> AI 驅動的軟體交付託管平台 — 解決台灣自由接案市場的信任問題

TrustCase 是一個專為台灣自由接案市場設計的專案交付託管平台。透過 AI 規格生成、里程碑狀態機、藍新金流託管、SHA-256 防篡改審計，解決「付了錢拿不到東西」或「做了東西拿不到錢」的信任問題。

## 技術架構

| 層級 | 技術 |
|------|------|
| 前端 | React 18、TypeScript、Vite、Tailwind CSS、Shadcn UI |
| 後端 | FastAPI、Python 3.12 |
| 資料庫 | Supabase（PostgreSQL）、Prisma ORM |
| 身份驗證 | Clerk |
| 金流 | 藍新金流（MPG）|
| AI | OpenAI GPT-4o、Chain-of-Thought Prompting |
| ML | Random Forest、SBERT、scikit-learn |
| 儲存 | AWS S3 |
| 部署 | Docker Compose |

### 核心功能

| 模組 | 說明 | 負責人 |
|------|------|--------|
| 專案管理 | CRUD + 狀態機 + 發布/關閉/完成 | ZiPing |
| 報價系統 | 接案者報價 + 業主審核 | ZiPing |
| 使用者系統 | Clerk 認證 + 雙重身份 (Client/Freelancer/Hybrid) | ZiPing |
| 技能管理 | 使用者技能 CRUD + 技能清單 | ZiPing |
| 作品集 | 作品集 CRUD | ZiPing |
| 人才庫 | 接案者搜尋 + 詳情 | ZiPing |
| 社群資源 | MBTI 測驗 + 學習資源 + 知識庫 | ZiPing |
| 設定 | 服務/通知/隱私設定 | ZiPing |
| AI 規格生成 | GPT-4o 需求分析 → User Story + 驗收標準 | bai0821 |
| 合約簽署 | 雙方電子簽 + SHA-256 內容存證 | bai0821 |
| 里程碑管理 | 建立/入金/交付/驗收完整流程 | bai0821 |
| 藍新金流 | AES-256-CBC 加密 MPG 串接 (授權/請款/退款) | bai0821 |
| 檔案上傳 | Supabase Storage + 簽名下載 URL | bai0821 |
| 審計日誌 | 全操作記錄 + 防篡改 Hash 驗證 | bai0821 |

---

### Router Hub 架構

所有 API route 統一由 `app/api/v1/router.py` 集中管理，`main.py` 只有一行 include：

```python
# main.py
app.include_router(api_v1_router, prefix="/api/v1")
```

新增模組只動 `router.py`，不用動 `main.py`。

---

## 快速啟動（Docker）

**前置需求**：安裝 [Docker Desktop](https://www.docker.com/products/docker-desktop/)
```bash
# 1. Clone 專案
git clone https://github.com/benben83922/trustcase.git
cd trustcase

# 2. 建立環境變數檔案
cp .env.example .env
# 填入必要的 API 金鑰（見下方說明）

# 3. 啟動服務
docker compose up --build

# 前端：http://localhost:4567
# 後端：http://localhost:8000
# API 文件：http://localhost:8000/api/docs
```

## 環境變數設定

複製 `.env.example` 並填入以下金鑰：
```env
# Supabase
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_KEY=
DATABASE_URL=

# Clerk 身份驗證
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
CLERK_ISSUER_URL=
CLERK_WEBHOOK_SECRET=
VITE_CLERK_PUBLISHABLE_KEY=

# OpenAI
OPENAI_API_KEY=

# AWS S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=

# 藍新金流
NEWEBPAY_MERCHANT_ID=
NEWEBPAY_HASH_KEY=
NEWEBPAY_HASH_IV=
```

## 本地開發（無 Docker 備案）

> 建議使用 Docker Compose 啟動，以下為無法使用 Docker 時的備案。

**後端：**
```bash
python -m venv venv
venv\Scripts\activate      # Windows
source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
cd app
uvicorn main:app --reload --port 8000
```

**前端（另開終端機）：**
```bash
npm install
npm run dev
# 開啟 http://localhost:4567
```

> 注意：本地開發模式下，vite.config.ts 的 proxy target 需改回 http://localhost:8000

### 跑測試

```bash
pytest -v   # 81 cases, < 1 秒
```

## 專案結構

```
trustcase/
├── app/                  # FastAPI 後端
│   ├── api/v1/           # API 路由
│   ├── services/         # 業務邏輯（AI、金流、審計）
│   ├── schemas/          # Pydantic Schema
│   └── main.py
├── src/                  # React 前端
│   ├── features/         # 功能模組
│   ├── pages/            # 頁面元件
│   └── components/       # 共用元件
├── supabase/             # Supabase migrations
├── tests/                # 測試
├── Dockerfile            # 後端 Docker
├── Dockerfile.frontend   # 前端 Docker
├── docker-compose.yml    # Docker Compose
├── vite.config.ts        # Vite 設定
└── .env.example          # 環境變數範本
```

---

## API Endpoints (共 60+)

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
| GET | `/api/v1/users/{user_id}` | 取得使用者資料 |
| PATCH | `/api/v1/users/{user_id}` | 更新使用者資料 |
| POST | `/api/v1/users/{user_id}/role` | 設定角色 |
| POST | `/api/v1/users/sync` | Clerk 同步使用者 |
| PATCH | `/api/v1/users/identity` | 切換身份 |
| POST | `/api/v1/webhooks/clerk` | Clerk Webhook |

### 技能管理 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/user_skills` | 列出我的技能 |
| GET | `/api/v1/user_skills/{user_id}` | 取得指定用戶技能 |
| POST | `/api/v1/user_skills` | 新增技能 |
| DELETE | `/api/v1/user_skills/{id}` | 刪除技能 |
| GET | `/api/v1/skills` | 取得技能清單 |

### 作品集 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/user_portfolio_items/{user_id}` | 取得作品集 |
| POST | `/api/v1/user_portfolio_items` | 新增作品 |
| PATCH | `/api/v1/user_portfolio_items/{item_id}` | 更新作品 |
| DELETE | `/api/v1/user_portfolio_items/{item_id}` | 刪除作品 |

### 設定 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/settings/service/{user_id}` | 取得服務設定 |
| POST | `/api/v1/settings/service/{user_id}` | 更新服務設定 |
| GET | `/api/v1/settings/notification/{user_id}` | 取得通知設定 |
| POST | `/api/v1/settings/notification/{user_id}` | 更新通知設定 |
| GET | `/api/v1/settings/privacy/{user_id}` | 取得隱私設定 |
| POST | `/api/v1/settings/privacy/{user_id}` | 更新隱私設定 |

### 人才庫 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/talents` | 搜尋人才 |
| GET | `/api/v1/talents/{talent_id}` | 人才詳情 |

### 社群資源 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| GET | `/api/v1/community/mbti/questions` | MBTI 問題 |
| GET | `/api/v1/community/mbti/results/{user_id}` | MBTI 結果 |
| GET | `/api/v1/community/mbti/progress/{user_id}` | MBTI 進度 |
| POST | `/api/v1/community/mbti/progress` | 儲存 MBTI 進度 |
| POST | `/api/v1/community/mbti/submit` | 提交 MBTI |
| GET | `/api/v1/community/learning` | 學習資源 |
| GET | `/api/v1/community/knowledge` | 知識庫 |

### 上傳 (ZiPing)

| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/upload/avatar/{user_id}` | 上傳大頭貼 |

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
| PATCH | `/api/v1/milestones/{id}/status` | 更新里程碑狀態 |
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

---

## 資料庫 (Supabase)

在 Supabase SQL Editor 依序執行 `supabase/migrations/` 下的 14 個 SQL 檔案。

bai0821 新增的表格：

| 表格 | Migration |
|------|-----------|
| contracts | `20260302_contracts_audit_logs.sql` |
| audit_logs | `20260302_contracts_audit_logs.sql` |
| files | `20260302_files.sql` |

---

## 測試

| 測試檔 | Cases | 涵蓋 |
|--------|-------|------|
| test_batch1_spec.py | 20 | AI generate / confirm / chat / estimate |
| test_batch2_milestone_escrow.py | 21 | 完整狀態機 + 資金託管 |
| test_batch3_contract_audit_deliverable.py | 21 | 簽署 / 防篡改 / 交付 |
| test_batch4_newebpay_file.py | 19 | 金流 / 檔案上傳 |
| **Total** | **81** | |

---

## 部署

| 服務 | 平台 |
|------|------|
| 前端 SPA | Vercel |
| 後端 API | Render (Python 3.12) |
| 資料庫 | Supabase |

Render Start Command: `cd app && uvicorn main:app --host 0.0.0.0 --port $PORT`

---

## 團隊分工

| 成員 | 負責範圍 |
|------|---------|
| **ZiPing** | 專案 CRUD、報價、Clerk 認證、使用者管理、技能/作品集/人才庫/社群/設定模組 |
| **bai0821** | AI 規格生成、合約簽署、里程碑狀態機、藍新金流、檔案上傳、審計日誌、測試 81 cases |

---

## License

Private — TrustCase Team
