# TrustCase API (FastAPI)

AI 驅動的軟體交付履約平台 — 後端 API

## 技術棧

- **框架**: FastAPI + Uvicorn
- **語言**: Python 3.11+
- **金流**: 藍新金流 (NewebPay) — 授權 + 請款模式
- **Phase 0**: In-memory store (不需要 DB)
- **Phase 1**: Supabase (PostgreSQL) + Clerk + OpenAI

## 快速開始

```bash
# 1. 安裝依賴
pip install -r requirements.txt

# 2. 複製環境變數
cp .env.example .env

# 3. 啟動伺服器
PYTHONPATH=src uvicorn trustcase_api.main:app --reload --port 8000

# 4. 開啟 API 文件
open http://localhost:8000/api/docs
```

## 跑測試

```bash
PYTHONPATH=src pytest tests/ -v
```

## API Endpoints

### 專案 (Projects)
| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects` | 建立專案 |
| GET | `/api/v1/projects` | 列出專案 |
| GET | `/api/v1/projects/{id}` | 取得專案 |
| POST | `/api/v1/projects/{id}/publish` | 發布專案 |

### 里程碑 (Milestones)
| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects/{id}/milestones` | 建立里程碑 |
| GET | `/api/v1/projects/{id}/milestones` | 列出里程碑 |
| POST | `/api/v1/milestones/{id}/fund` | 入金 (藍新授權) |
| POST | `/api/v1/milestones/{id}/submit` | 提交交付 |
| PATCH | `/api/v1/milestones/{id}/checklist` | 更新 checklist |
| POST | `/api/v1/milestones/{id}/approve` | 驗收 (藍新請款) |
| POST | `/api/v1/milestones/{id}/revision` | 要求修改 |
| POST | `/api/v1/milestones/{id}/dispute` | 發起爭議 |

### AI 服務
| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/ai/generate-spec` | AI 生成規格書 |
| POST | `/api/v1/ai/intake` | 需求拆解 Agent |
| GET | `/api/v1/ai/intake/{id}` | 查詢拆解結果 |
| POST | `/api/v1/ai/intake/apply` | 一鍵建案 |
| POST | `/api/v1/specs/chat` | AI 需求對話 |
| POST | `/api/v1/specs/estimate` | AI 報價估算 |

### 合約 (Contracts)
| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/projects/{id}/contract` | 生成合約 |
| POST | `/api/v1/contracts/{id}/sign` | 簽署合約 |
| GET | `/api/v1/contracts/{id}` | 取得合約 |

### Webhooks (藍新)
| Method | Path | 說明 |
|--------|------|------|
| POST | `/api/v1/webhooks/newebpay/notify` | 藍新背景通知 |
| POST | `/api/v1/webhooks/newebpay/return` | 藍新前端導向 |
| POST | `/api/v1/webhooks/newebpay/test` | 測試用 webhook |

## 金流架構 (藍新 NewebPay)

```
業主點「入金」
    ↓
POST /milestones/{id}/fund
    ↓
建立藍新 MPG 付款頁面 (授權模式，不直接扣款)
    ↓
業主在藍新頁面完成信用卡/ATM 付款
    ↓
藍新 NotifyURL callback → POST /webhooks/newebpay/notify
    ↓
里程碑狀態: pending → funded (已授權)
    ↓
接案者提交 → 業主驗收
    ↓
POST /milestones/{id}/approve
    ↓
藍新 Close API 請款 (正式扣款)
    ↓
里程碑狀態: approved
```

## 認證 (Phase 0)

開發期間使用 header 認證:

```bash
curl -X POST http://localhost:8000/api/v1/projects \
  -H "X-Test-User-Id: user_001" \
  -H "Content-Type: application/json" \
  -d '{"title": "測試專案", "description": "測試用"}'
```

Phase 1 改為 Clerk JWT: `Authorization: Bearer <clerk_jwt>`

## 目錄結構

```
src/trustcase_api/
├── main.py                 # FastAPI 入口
├── core/
│   ├── config.py          # 環境設定
│   ├── errors.py          # 結構化錯誤
│   ├── auth.py            # 認證中介層
│   └── types.py           # 共用型別
├── services/
│   ├── audit.py           # 審計日誌 (不可篡改)
│   ├── project.py         # 專案 CRUD + 狀態機
│   ├── milestone.py       # 里程碑 + 紅綠燈機制
│   ├── spec.py            # AI 規格生成
│   ├── contract.py        # 合約管理
│   ├── intake.py          # 需求拆解 Agent
│   └── newebpay.py        # 藍新金流串接
├── routes/
│   ├── health.py
│   ├── projects.py
│   ├── milestones.py
│   ├── specs.py
│   ├── contracts.py
│   ├── intake.py
│   └── webhooks.py
└── schemas/
    └── common.py          # Pydantic request/response models
```
