# TrustCase Phase 0 — API Layer

AI 驅動的軟體交付託管平台，Phase 0 完整 API 實作。

## 快速開始

```bash
# 解壓後放入 monorepo 根目錄
unzip trustcase-phase0-api.zip -d trustcase

# 安裝依賴 & 跑測試
cd trustcase/apps/web
npm install
npm test
```

## 技術棧

| 層級 | 技術 |
|------|------|
| Runtime | Node.js + TypeScript |
| Framework | Next.js 14 (App Router) |
| API Style | RESTful, `/api/v1/*` |
| Testing | Vitest |
| Auth (Phase 1) | Clerk |
| Payment (Phase 1) | Stripe Connect Express |
| Database (Phase 1) | Supabase + Prisma ORM |

Phase 0 使用 in-memory store 模擬所有外部服務，無需任何環境變數即可運行測試。

## 目錄結構

```
trustcase/
├── packages/
│   └── types/src/
│       └── api.ts                         # 共用 API 型別 (ErrorType, ErrorCode)
│
└── apps/web/
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    │
    ├── __tests__/
    │   ├── unit/
    │   │   └── milestone-state-machine.test.ts
    │   ├── integration/
    │   │   ├── milestone.service.test.ts       # 20+ cases
    │   │   ├── escrow.service.test.ts          # 20 cases
    │   │   ├── contract.service.test.ts        # 24 cases
    │   │   └── spec.service.test.ts            # 13 cases
    │   └── e2e/
    │       └── full-lifecycle.e2e.test.ts      # 6 端對端場景
    │
    └── src/
        ├── lib/                               # 基礎設施
        │   ├── errors.ts                      # 錯誤類別體系
        │   ├── types.ts                       # 核心型別定義
        │   ├── config.ts                      # 環境變數
        │   ├── auth.ts                        # Clerk 認證 (Phase 0: mock)
        │   └── api-handler.ts                 # 統一路由包裝器
        │
        ├── services/                          # 業務邏輯層
        │   ├── audit.service.ts               # 審計日誌
        │   ├── project.service.ts             # 專案 CRUD
        │   ├── spec.service.ts                # AI 規格生成/對話/估價
        │   ├── contract.service.ts            # 合約生成/簽署/下載
        │   ├── milestone.service.ts           # 里程碑全生命週期
        │   ├── escrow.service.ts              # 金流託管帳本
        │   └── deliverable.service.ts         # 交付物下載/驗證
        │
        ├── features/
        │   └── milestone/
        │       └── milestone-state-machine.ts # 狀態機
        │
        └── app/api/v1/                        # 45 個 HTTP 端點
            ├── health/
            ├── version/
            ├── files/upload/
            ├── ai/generate-spec/
            ├── projects/
            ├── milestones/
            ├── specs/
            ├── contracts/
            ├── deliverables/
            ├── escrow/
            ├── users/me/
            └── webhooks/
```

## API 端點總覽 (45 個)

### System (3)

| Method | Path | 說明 |
|--------|------|------|
| `GET` | `/health` | 健康檢查 |
| `GET` | `/version` | 版本資訊 |
| `POST` | `/files/upload` | 檔案上傳 |

### Projects (7)

| Method | Path | 說明 |
|--------|------|------|
| `POST` | `/projects` | 建立專案 |
| `GET` | `/projects` | 專案列表 |
| `GET` | `/projects/{id}` | 專案詳情 |
| `POST` | `/projects/{id}/publish` | 發布專案 |
| `GET` | `/projects/{id}/spec` | 取得規格書 |
| `GET` | `/projects/{id}/audit-logs` | 審計日誌 |
| `POST`+`GET` | `/projects/{id}/contract` | 合約操作 |
| `POST`+`GET` | `/projects/{id}/milestones` | 里程碑操作 |

### Milestones (11)

| Method | Path | 說明 |
|--------|------|------|
| `GET` | `/milestones/{id}` | 里程碑詳情 |
| `PATCH` | `/milestones/{id}` | 更新 (pending only) |
| `DELETE` | `/milestones/{id}` | 刪除 (pending only) |
| `POST` | `/milestones/{id}/fund` | 發起付款 |
| `POST` | `/milestones/{id}/submit` | 提交交付物 |
| `PATCH` | `/milestones/{id}/checklist` | 驗收清單 |
| `POST` | `/milestones/{id}/approve` | 審批放款 |
| `POST` | `/milestones/{id}/revision` | 要求修改 |
| `POST` | `/milestones/{id}/dispute` | 發起爭議 |
| `POST`+`GET` | `/milestones/{id}/comments` | 留言 |

### Specs (4)

| Method | Path | 說明 |
|--------|------|------|
| `POST` | `/ai/generate-spec` | AI 生成規格書 |
| `POST` | `/specs/{id}/confirm` | 確認規格書 |
| `POST` | `/specs/chat` | AI 需求對話 |
| `POST` | `/specs/estimate` | AI 成本估算 |

### Contracts (4)

| Method | Path | 說明 |
|--------|------|------|
| `GET` | `/contracts/{id}` | 合約詳情 |
| `POST` | `/contracts/{id}/sign` | 數位簽署 |
| `GET` | `/contracts/{id}/download` | 下載 PDF |
| `GET` | `/users/me/contracts` | 我的合約列表 |

### Deliverables (2)

| Method | Path | 說明 |
|--------|------|------|
| `GET` | `/deliverables/{milestone_id}/download` | 下載交付物 |
| `POST` | `/deliverables/{milestone_id}/verify` | SHA-256 驗證 |

### Escrow (8)

| Method | Path | 說明 |
|--------|------|------|
| `GET` | `/users/me/escrow/balance` | 餘額查詢 |
| `GET` | `/users/me/escrow/transactions` | 交易記錄 |
| `POST` | `/users/me/escrow/withdraw` | 提款 |
| `POST`+`GET` | `/users/me/bank-account` | 銀行帳戶 |
| `GET` | `/escrow/{id}` | 單筆託管紀錄 |
| `POST` | `/escrow/{id}/release` | 釋放資金 |
| `POST` | `/escrow/{id}/refund` | 退款 |

### Webhooks (3)

| Method | Path | 說明 |
|--------|------|------|
| `POST` | `/webhooks/stripe` | Stripe 回調 |
| `POST` | `/webhooks/newebpay` | 藍新金流回調 |
| `POST` | `/webhooks/ecpay` | 綠界回調 |

## 核心架構

### 狀態機

里程碑嚴格遵循單向狀態流：

```
pending ──FUND──→ funded ──SUBMIT──→ submitted ──APPROVE──→ approved ──TRANSFER──→ released
                    ↑                    │
                    └──REQUEST_REVISION───┘
                                         │
                                    RAISE_DISPUTE
                                         │
                                         ↓
                  refunded ←──REFUND── dispute
```

### 金流

```
業主付款 → Stripe Checkout → webhook → recordDeposit → client.pending ↑
                                                            │
                                                    milestone approve
                                                    ┌───────┴───────┐
                                                    ▼               ▼
                                              releaseEscrow   refundEscrow
                                                    │               │
                                                    ▼               ▼
                                          freelancer.available  client.available
                                                    │
                                                    ▼
                                                 withdraw → 銀行帳戶
```

### 審計

所有關鍵操作自動產生審計日誌，包含：spec_generated, spec_confirmed, contract_generated, contract_signed, milestone_created, milestone_funded, deliverable_submitted, checklist_updated, milestone_approved, payment_released, dispute_raised, revision_requested, deliverable_downloaded, deliverable_verified, contract_downloaded 等 15+ 種 action。

### 統一錯誤處理

所有端點透過 `apiHandler` 包裝，自動處理：

- 認證驗證 (Clerk JWT)
- 請求 ID 注入 (`X-Request-Id`)
- 統一錯誤回應格式
- 500 兜底 (Internal Server Error)

錯誤回應格式：

```json
{
  "error": {
    "type": "not_found_error",
    "code": "resource_not_found",
    "message": "Milestone not found",
    "request_id": "req_abc123"
  }
}
```

## 測試

```bash
cd apps/web

npm test              # 執行所有測試
npm run test:watch    # Watch 模式
```

### 測試統計

| 類別 | 檔案 | Cases | Assertions |
|------|------|-------|------------|
| Unit | milestone-state-machine | 15+ | 30+ |
| Integration | milestone.service | 20+ | 50+ |
| Integration | escrow.service | 20 | 50 |
| Integration | contract.service | 24 | 44 |
| Integration | spec.service | 13 | 32 |
| E2E | full-lifecycle | 6 | 71 |
| **合計** | **6 files** | **63** | **197** |

### E2E 測試場景

1. **Happy Path** — 完整業務流程 (project → spec → contract → fund → submit → approve → release → withdraw)
2. **Revision Path** — 提交 → 退回修改 → 重新提交 → 通過
3. **Dispute Path** — 爭議處理 → 部分退款 + 部分釋放
4. **Multi-Milestone** — 3 個里程碑不同狀態並行
5. **Authorization** — 外部人員完全隔離驗證
6. **Audit Completeness** — 15+ 種審計 action 全覆蓋驗證

## Phase 0 → Phase 1 升級路徑

Phase 0 使用 in-memory store，升級到 Phase 1 需替換：

| 項目 | Phase 0 | Phase 1 |
|------|---------|---------|
| Database | `Map<string, T>` | Prisma + Supabase PostgreSQL |
| Auth | Mock `getCurrentUser()` | Clerk `auth()` |
| Payment | Mock checkout URL | Stripe Checkout Session API |
| File Storage | Mock SHA-256 | AWS S3 + presigned URL |
| AI | Pattern matching | OpenAI / Anthropic API |
| PDF | Mock download URL | Puppeteer server-side render |
| Webhook 驗證 | Signature skip | `stripe.webhooks.constructEvent()` |
| 台灣金流 | Mock decrypt | AES-256-CBC / CheckMacValue |

每個 Service 檔案內都有 `// Phase 0` / `// Phase 1` 註解標示升級點。

## 相關文件

- `TrustCase_PRD.md` — 產品需求文件
- `TrustCase_API_Specification.md` — API 規格
- `TrustCase_Module_Specification.md` — 模組規格 (DbC)
- `TrustCase_Architecture.md` — 架構設計
- `TrustCase_BDD_Guide.md` — BDD 測試指南
- `epic_*.feature` — BDD 場景定義

## License

Proprietary — TrustCase
