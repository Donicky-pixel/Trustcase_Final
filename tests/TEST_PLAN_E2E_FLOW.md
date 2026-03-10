# TrustCase 接案完整流程 — 端對端測試計畫

> 涵蓋：業主發案 → 接案者投標 → 業主接受投標 → 決定里程碑 → 交付物上傳 → 驗收通過/拒絕 → 儲值(入金) → 撥款 → 結案 → 爭議流程

---

## 目錄

1. [測試策略](#1-測試策略)
2. [Phase 1 — 業主發案](#2-phase-1--業主發案)
3. [Phase 2 — 接案者投標 (Quote)](#3-phase-2--接案者投標-quote)
4. [Phase 3 — 業主審核與接受投標](#4-phase-3--業主審核與接受投標)
5. [Phase 4 — 合約簽署](#5-phase-4--合約簽署)
6. [Phase 5 — 決定里程碑](#6-phase-5--決定里程碑)
7. [Phase 6 — 儲值/入金 (Escrow Funding)](#7-phase-6--儲值入金-escrow-funding)
8. [Phase 7 — 交付物上傳與提交](#8-phase-7--交付物上傳與提交)
9. [Phase 8 — 驗收通過與否](#9-phase-8--驗收通過與否)
10. [Phase 9 — 撥款 (Release)](#10-phase-9--撥款-release)
11. [Phase 10 — 結案](#11-phase-10--結案)
12. [Phase 11 — 爭議流程](#12-phase-11--爭議流程)
13. [Phase 12 — 端對端完整流程 (Happy Path)](#13-phase-12--端對端完整流程-happy-path)
14. [Phase 13 — 端對端異常流程](#14-phase-13--端對端異常流程)
15. [附錄：測試基礎設施](#15-附錄測試基礎設施)

---

## 1. 測試策略

### 1.1 測試層級

| 層級 | 目標 | 工具 | 數量(預估) |
|------|------|------|-----------|
| **Unit** | 單一 Service 方法的邏輯正確性 | pytest + in-memory | ~90 cases |
| **Integration** | 跨 Service 的流程串接 (e.g. Quote 接受 → Project 狀態更新) | pytest + in-memory | ~30 cases |
| **E2E** | 從 API Router 層打到 Service 層的完整請求/回應 | pytest + httpx AsyncClient + TestClient | ~20 cases |

### 1.2 測試環境

- **TESTING=1**：啟用 in-memory 模式，不依賴外部服務
- **Auth Mock**：使用 `{"id": "user_xxx", "role": "client/freelancer"}` 字典
- **DB Mock**：各 Service 的 `_clear()` / `_seed_project()` 方法
- **Payment Mock**：NewebPay mock 模式 (無 merchant credentials)
- **Storage Mock**：檔案存入 in-memory，URL 為 placeholder

### 1.3 命名規則

```
test_<phase>_<scenario>_<expected_result>

範例:
test_publish_project_success
test_submit_quote_duplicate_raises_error
test_approve_milestone_checklist_incomplete_raises
```

### 1.4 共用 Fixtures

```python
@pytest.fixture
def client_user():
    return {"id": "user_client_001", "role": "client"}

@pytest.fixture
def freelancer_user():
    return {"id": "user_freelancer_001", "role": "freelancer"}

@pytest.fixture
def freelancer_user_2():
    return {"id": "user_freelancer_002", "role": "freelancer"}

@pytest.fixture
def sample_project(client_user):
    return {
        "id": "proj_test_001",
        "client_id": client_user["id"],
        "title": "電商網站開發",
        "description": "需要一個完整的電商網站...",
        "status": "draft",
        "budget_min": 50000,
        "budget_max": 100000,
        "budget_type": "fixed",
        "currency": "TWD",
        "project_type": "web_development",
    }

@pytest.fixture
def published_project(sample_project):
    """已發布的專案"""
    sample_project["status"] = "published"
    return sample_project

@pytest.fixture
def active_project(sample_project, freelancer_user):
    """已啟動的專案 (有接案者)"""
    sample_project["status"] = "active"
    sample_project["freelancer_id"] = freelancer_user["id"]
    sample_project["total_amount"] = 80000
    sample_project["accepted_quote_id"] = "quote_001"
    return sample_project
```

---

## 2. Phase 1 — 業主發案

### 狀態機: `draft → published`

### 2.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P1-01 | 建立草稿專案 | Client 身份 | `POST /projects` 含 title, description, budget | 回傳 project，status=`draft`，id 存在 |
| P1-02 | 建立含技能標籤的專案 | Client 身份 | `POST /projects` 含 skills=["React","Python"] | 專案建立且 skills 正確關聯 |
| P1-03 | 建立含里程碑的專案 | Client 身份 | `POST /projects` 含 milestones 陣列 | 專案建立且里程碑記錄存在 |
| P1-04 | 修改草稿專案 | 草稿專案已存在 | `PATCH /projects/{id}` 更新 title, budget | 欄位正確更新，updated_at 改變 |
| P1-05 | 發布專案 | 草稿專案已存在 | `POST /projects/{id}/publish` | status 從 `draft` → `published` |
| P1-06 | 直接發布專案 | Client 身份 | `POST /projects/direct-publish` | 回傳 project，status=`published` |
| P1-07 | 刪除草稿專案 | 草稿專案已存在 | `DELETE /projects/{id}` | 回傳成功，專案移除 |
| P1-08 | 列出專案(分頁) | 多筆已發布專案 | `GET /projects?page=1&page_size=5` | 回傳分頁結果，has_more 正確 |

### 2.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P1-E01 | 缺少標題 | Client 身份 | `POST /projects` 不含 title | 400 MissingParameterError |
| P1-E02 | 非 Client 身份建立 | Freelancer 身份 | `POST /projects` | 403 ForbiddenError |
| P1-E03 | 重複發布 | 已發布專案 | `POST /projects/{id}/publish` | 400 StateConflictError |
| P1-E04 | 刪除非草稿專案 | 已發布專案 | `DELETE /projects/{id}` | 400 錯誤 (只有 draft 可刪) |
| P1-E05 | 修改已發布專案 | 已發布專案 | `PATCH /projects/{id}` | 視實作：成功或 400 |
| P1-E06 | 不存在的專案 | 無 | `GET /projects/{invalid_id}` | 404 NotFoundError |

### 2.3 邊界條件

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P1-B01 | 預算 min > max | budget_min=100000, budget_max=50000 | 400 ValidationError |
| P1-B02 | 負數預算 | budget_min=-1000 | 400 ValidationError |
| P1-B03 | 空標題 (min_length=1) | title="" | 400 ValidationError |
| P1-B04 | 分頁 page_size=0 | `GET /projects?page_size=0` | 400 (ge=1) |
| P1-B05 | 分頁 page_size>50 | `GET /projects?page_size=100` | 400 (le=50) |

---

## 3. Phase 2 — 接案者投標 (Quote)

### 狀態機: `submitted` (由 freelancer 提交)

### 3.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P2-01 | 提交報價 | 已發布專案 + Freelancer | `POST /projects/{id}/quotes` {amount:80000, duration_weeks:4, summary:"我有3年經驗..."} | 回傳 quote，status=`submitted`，full_project_amount=80000，duration=28 天 |
| P2-02 | 查看我的報價 | 已有提交報價 | `GET /quotes/my` | 回傳含此報價的陣列 |
| P2-03 | 查看特定專案的我的報價 | 已有提交報價 | `GET /projects/{id}/quotes/my` | 回傳該筆報價 |
| P2-04 | 多人投標 | 2位 Freelancer | 兩人分別 POST 報價 | 各自成功，GET 列表含 2 筆 |
| P2-05 | 撤回報價 | 已提交報價 | `POST /projects/{id}/quotes/{qid}/withdraw` | status → `withdrawn` |

### 3.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P2-E01 | 非 Freelancer 投標 | Client 身份 | `POST /projects/{id}/quotes` | 403 ForbiddenError |
| P2-E02 | 重複投標 | 同一 Freelancer 已有報價 | 再次 `POST /projects/{id}/quotes` | 400 錯誤 |
| P2-E03 | summary 太短 | summary 不滿 10 字 | `POST /projects/{id}/quotes` | 400 ValidationError |
| P2-E04 | amount ≤ 0 | amount=0 | `POST /projects/{id}/quotes` | 400 ValidationError |
| P2-E05 | duration_weeks ≤ 0 | duration_weeks=0 | `POST /projects/{id}/quotes` | 400 ValidationError |
| P2-E06 | 撤回已被接受的報價 | Quote status=accepted | `POST .../withdraw` | 400 StateConflictError |
| P2-E07 | 非擁有者撤回 | 別人的 quote | `POST .../withdraw` | 403/404 |

### 3.3 邊界條件

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P2-B01 | summary 剛好 10 字 | summary="1234567890" | 成功 |
| P2-B02 | 極大金額 | amount=99999999.99 | 成功 (numeric 12,2 上限) |
| P2-B03 | duration_weeks=1 (最小) | duration_weeks=1 | 成功，duration_days=7 |

---

## 4. Phase 3 — 業主審核與接受投標

### 狀態機: Quote `submitted → viewed → shortlisted → accepted/rejected`
### 連動: Project `published → negotiating → active`

### 4.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P3-01 | 列出所有報價 | Client 身份 + 多筆報價 | `GET /projects/{id}/quotes` | 回傳含 freelancer 資訊的陣列 |
| P3-02 | 已讀報價 | Client 身份 + quote | PATCH status → `viewed` | Quote status=`viewed`，viewed_at 有值 |
| P3-03 | 加入候選清單 | Client 身份 + quote | PATCH status → `shortlisted` | Quote=`shortlisted`，Project=`negotiating` |
| P3-04 | 多筆加入候選 | 2 筆 quotes | 分別 PATCH → `shortlisted` | 兩筆都 shortlisted，Project 維持 `negotiating` |
| P3-05 | 接受報價 | Client 身份 + shortlisted quote | PATCH status → `accepted` | Quote=`accepted`，Project=`active`，freelancer_id 寫入，total_amount 更新 |
| P3-06 | 拒絕報價(含原因) | Client 身份 + quote | PATCH status → `rejected` + feedback | Quote=`rejected`，rejection_reason 有值 |
| P3-07 | 直接接受(跳過 shortlist) | Client + submitted quote | PATCH status → `accepted` | 合法轉換，Project → `active` |

### 4.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P3-E01 | Freelancer 審核報價 | Freelancer 身份 | PATCH status → accepted | 403 ForbiddenError |
| P3-E02 | 接受已拒絕的報價 | rejected quote | PATCH → accepted | 400 StateConflictError (terminal) |
| P3-E03 | 接受已撤回的報價 | withdrawn quote | PATCH → accepted | 400 StateConflictError (terminal) |
| P3-E04 | 重複接受 | 已 accepted | PATCH → accepted 再次 | 400 StateConflictError (terminal) |
| P3-E05 | 不存在的報價 | invalid quote_id | PATCH status | 404 NotFoundError |

### 4.3 連動驗證 (Integration)

| # | 測試案例 | 操作 | 驗證項目 |
|---|---------|------|---------|
| P3-I01 | 接受報價後專案狀態 | Accept quote | Project.status == `active` |
| P3-I02 | 接受報價後專案金額 | Accept quote (amount=80000) | Project.total_amount == 80000 |
| P3-I03 | 接受報價後 freelancer_id | Accept quote | Project.freelancer_id == quote.freelancer_id |
| P3-I04 | 接受報價後 accepted_quote_id | Accept quote | Project.accepted_quote_id == quote.id |
| P3-I05 | Shortlist 後專案狀態 | Shortlist quote | Project.status == `negotiating` |

---

## 5. Phase 4 — 合約簽署

### 狀態機: Contract `draft → pending_signature → active`

### 5.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P4-01 | 生成合約 | Active project + Client | `POST /projects/{id}/contract` | Contract status=`draft`，content_hash 存在 |
| P4-02 | 自訂條款生成 | Active project + Client | `POST .../contract` + terms | 合約包含自訂 terms |
| P4-03 | 業主簽署 | Draft contract + Client | `POST /contracts/{id}/sign` {agreed_to_terms:true} | status → `pending_signature`，signature 記錄建立 |
| P4-04 | 接案者簽署 | pending_signature + Freelancer | `POST /contracts/{id}/sign` | status → `active`，signed_at 有值 |
| P4-05 | 查看合約 | Active contract + 參與者 | `GET /contracts/{id}` | 回傳完整合約含簽名 |
| P4-06 | 我的合約列表 | 有合約的使用者 | `GET /users/me/contracts` | 回傳含此合約 |

### 5.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P4-E01 | 非 Client 生成合約 | Freelancer 身份 | `POST .../contract` | 403 ForbiddenError |
| P4-E02 | 重複生成合約 | 已有 active contract | `POST .../contract` | 409 StateConflictError |
| P4-E03 | 未同意條款簽署 | agreed_to_terms=false | `POST /contracts/{id}/sign` | 400 ValidationError |
| P4-E04 | 重複簽署 | Client 已簽 | Client 再簽一次 | 409 StateConflictError |
| P4-E05 | 外部人員查看 | 非參與者 | `GET /contracts/{id}` | 403 ForbiddenError |
| P4-E06 | 合約已 active 後簽署 | Active contract | `POST .../sign` | 400 StateConflictError |

### 5.3 完整性驗證

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P4-V01 | SHA-256 hash 格式 | 生成合約 | content_hash 以 `sha256:` 開頭，長度 71 |
| P4-V02 | 簽名 hash 包含 doc_hash | 簽署合約 | signature.doc_hash == contract.content_hash |
| P4-V03 | 簽名含 IP | 簽署合約 | signature.signature_ip 存在 |

---

## 6. Phase 5 — 決定里程碑

### 5.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P5-01 | 建立單一里程碑 | Active project + 合約已簽 | `POST /projects/{id}/milestones` {title, amount, checklist} | Milestone status=`pending`，seq=1 |
| P5-02 | 建立多個里程碑 | Active project | 連續 POST 3 筆 | seq 分別為 1,2,3 |
| P5-03 | 修改 pending 里程碑 | pending milestone | `PATCH /milestones/{id}` 更新 title, amount | 欄位正確更新 |
| P5-04 | 刪除 pending 里程碑 | 3 筆 milestones | 刪除 seq=2 | 剩 2 筆，seq 自動 resequence |
| P5-05 | 列出里程碑 | 多筆 milestones | `GET /projects/{id}/milestones` | 按 seq 排序回傳 |
| P5-06 | 取得單一里程碑 | milestone 存在 | `GET /milestones/{id}` | 回傳完整資料 |

### 5.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P5-E01 | 缺少 title | Active project | POST 不含 title | 400 MissingParameterError |
| P5-E02 | 負數金額 | Active project | amount=-1000 | 400 ValidationError |
| P5-E03 | 非參與者建立 | 外部使用者 | POST milestones | 403 ForbiddenError |
| P5-E04 | 修改非 pending 里程碑 | funded milestone | PATCH | 409 StateConflictError |
| P5-E05 | 刪除非 pending 里程碑 | funded milestone | DELETE | 409 StateConflictError |

### 5.3 里程碑金額驗證

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P5-A01 | 里程碑金額總和 ≤ 專案總額 | 建立多筆里程碑 | 各 milestone.amount 之和 ≤ project.total_amount |
| P5-A02 | 里程碑 weight 總和 | 建立 weight 60% + 40% | 總和 = 100% |

---

## 7. Phase 6 — 儲值/入金 (Escrow Funding)

### 狀態機: Milestone `pending → funded`，Escrow `pending → funded`

### 7.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P6-01 | 建立託管結帳 | pending milestone + Client | `POST /milestones/{id}/escrow` | 回傳 escrow_id, checkout_url, session_id |
| P6-02 | 入金 (Fund) | pending milestone + Client | `POST /milestones/{id}/fund` | Mock: 直接 funded；Real: 回傳 form_data |
| P6-03 | NewebPay Webhook 確認 | 付款成功 | `POST /webhooks/newebpay/notify` (STATUS=SUCCESS) | Milestone → `funded`，Escrow → `funded` |
| P6-04 | 平台手續費計算 | amount=10000 | 建立 escrow | platform_fee = 500 (5%)，freelancer_payout = 9500 |
| P6-05 | 查看託管狀態 | Escrow 存在 | `GET /escrow/{id}` | 回傳完整 escrow 資料 |
| P6-06 | 查看我的餘額 | 有 funded escrow | `GET /users/me/escrow/balance` | balance 反映 funded 金額 |

### 7.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P6-E01 | 非 Client 入金 | Freelancer 身份 | `POST /milestones/{id}/fund` | 403 ForbiddenError |
| P6-E02 | 重複入金 | 已 funded milestone | `POST /milestones/{id}/fund` | 400/409 StateConflictError |
| P6-E03 | Webhook 失敗狀態 | 付款失敗 | notify STATUS=FAIL | payment status=`failed`，milestone 不變 |
| P6-E04 | 不存在的訂單 | invalid order_no | notify | error: unknown order |
| P6-E05 | 非 pending 的 milestone | funded milestone | fund 操作 | 409 StateConflictError |

### 7.3 NewebPay 加密驗證

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P6-C01 | AES-256-CBC 加密/解密對稱 | 加密後解密 | 原文一致 |
| P6-C02 | SHA256 TradeSha 驗證 | 計算 TradeSha | 與 NewebPay 回傳一致 |
| P6-C03 | PKCS7 Padding 正確性 | 各種長度字串 | pad/unpad 後復原 |
| P6-C04 | 篡改 TradeSha 偵測 | 修改 TradeSha | 驗證失敗，拒絕處理 |

---

## 8. Phase 7 — 交付物上傳與提交

### 狀態機: Milestone `funded → submitted`

### 8.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P7-01 | 上傳檔案 | 認證使用者 | `POST /files/upload` (file + milestone_id) | 回傳 attachment_id, sha256, file_url |
| P7-02 | 提交交付物 | funded milestone + Freelancer | `POST /milestones/{id}/submit` {attachment_id, description} | Milestone → `submitted`，deliverable 記錄建立 |
| P7-03 | 查看交付物 | 已提交 | `GET /deliverables/{id}` | 回傳 deliverable 資料含 version |
| P7-04 | 列出交付物版本 | 多次提交 | `GET /milestones/{id}/deliverables` | 按 version 倒序排列 |
| P7-05 | SHA-256 驗證 | 已提交 | `GET /deliverables/{id}/verify` | valid=true，stored_hash == calculated_hash |
| P7-06 | 取得檔案資訊 | 已上傳 | `GET /files/{id}` | 回傳 filename, file_size, mime_type |

### 8.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P7-E01 | 非 Freelancer 提交 | Client 身份 | `POST /milestones/{id}/submit` | 403 ForbiddenError |
| P7-E02 | 非 funded 提交 | pending milestone | submit | 409 StateConflictError |
| P7-E03 | 檔案超過 50MB | 大檔案 | `POST /files/upload` | 400 ApiError |
| P7-E04 | 不允許的 MIME type | .exe 檔案 | `POST /files/upload` | 400 ApiError |
| P7-E05 | 無效的 attachment_id | 不存在的 id | `POST /milestones/{id}/submit` | 404 NotFoundError |
| P7-E06 | 不存在的交付物 | invalid id | `GET /deliverables/{invalid}` | 404 NotFoundError |

### 8.3 檔案完整性

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P7-H01 | 相同內容相同 hash | 上傳兩次相同內容 | sha256 完全一致 |
| P7-H02 | 不同內容不同 hash | 上傳不同檔案 | sha256 不同 |
| P7-H03 | hash 格式 | 上傳任意檔案 | 64 字元 hex (lowercase) |

---

## 9. Phase 8 — 驗收通過與否

### 狀態機: Milestone `submitted → accepted` (通過) 或 `submitted → revision_requested` (拒絕/修改)

### 9.1 Happy Path — 驗收通過

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P8-01 | 勾選驗收項目 | submitted milestone + Client | `PATCH /milestones/{id}/checklist` {item_index:0, checked:true} | 項目被勾選，status_light 更新 |
| P8-02 | 全部勾選 → 綠燈 | 3 項 checklist | 逐一勾選全部 | status_light = `green` |
| P8-03 | 部分勾選 → 黃燈 | 3 項 checklist | 勾選 1 項 | status_light = `yellow` |
| P8-04 | 零勾選 → 紅燈 | 3 項 checklist | 不勾選 | status_light = `red` |
| P8-05 | 驗收通過 | 全部 green + Client | `POST /milestones/{id}/approve` | Milestone → `accepted`，payment captured |

### 9.2 Happy Path — 要求修改

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P8-06 | 要求修改 | submitted milestone + Client | `POST /milestones/{id}/revision` {reason:"logo 需調整"} | Milestone → `revision_requested`，revision_count++ |
| P8-07 | 修改後重新提交 | revision_requested + Freelancer | `POST /milestones/{id}/submit` | Milestone → `submitted`，新 deliverable version |
| P8-08 | 修改後驗收通過 | 重新提交 → 全勾選 | approve | Milestone → `accepted` |
| P8-09 | 多次修改循環 | 連續 revision × 2 | revision → submit → revision → submit → approve | revision_count=2，最終 accepted |

### 9.3 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P8-E01 | 未全勾選就 approve | checklist 未完成 | `POST .../approve` | 422 BusinessRuleError |
| P8-E02 | 非 Client 驗收 | Freelancer 身份 | `POST .../approve` | 403 ForbiddenError |
| P8-E03 | 非 Client 要求修改 | Freelancer 身份 | `POST .../revision` | 403 ForbiddenError |
| P8-E04 | 非 submitted 驗收 | pending milestone | approve | 409 StateConflictError |
| P8-E05 | 非 submitted 要求修改 | funded milestone | revision | 409 StateConflictError |
| P8-E06 | checklist index 超出範圍 | 3 項 checklist | item_index=5 | 400 ValidationError |
| P8-E07 | 非 submitted 勾選 checklist | funded milestone | PATCH checklist | 409 StateConflictError |

### 9.4 Payment Capture 驗證

| # | 測試案例 | 操作 | 預期結果 |
|---|---------|------|---------|
| P8-P01 | Approve 觸發 capture | approve milestone | newebpay.capture_payment 被呼叫 |
| P8-P02 | Capture 成功回傳 | mock capture | payment status=`captured`，captured_at 有值 |
| P8-P03 | Capture 失敗回滾 | capture 失敗情境 | milestone 不應變 accepted (依實作) |

---

## 10. Phase 9 — 撥款 (Release)

### 狀態機: Escrow `funded → released`

### 10.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P9-01 | 釋放款項 | funded escrow + accepted milestone | `POST /escrow/{id}/release` | Escrow → `released`，transfer_id 存在 |
| P9-02 | 撥款金額正確 | amount=10000 | release | freelancer_payout = 9500 (扣 5%) |
| P9-03 | 餘額更新 | release 後 | `GET /users/me/escrow/balance` | total_released 增加，balance (funded) 減少 |
| P9-04 | 金流總覽 | release 後 | `GET /users/me/finance/summary` | released_amount 正確 |

### 10.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P9-E01 | 釋放 pending escrow | pending escrow | release | 409 StateConflictError |
| P9-E02 | 重複釋放 | 已 released | release | 409 StateConflictError |
| P9-E03 | 釋放 refunded escrow | refunded escrow | release | 409 StateConflictError |

---

## 11. Phase 10 — 結案

### 狀態機: Project `active → completed`

### 11.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P10-01 | 完成專案 | All milestones released + Client | `POST /projects/{id}/complete` {completion_score:5} | Project → `completed`，actual_end_date 有值 |
| P10-02 | 完成分數紀錄 | completion_score=4 | complete | project.completion_score == 4 |

### 11.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P10-E01 | 非 active 結案 | draft project | complete | 400 StateConflictError |
| P10-E02 | 非 Client 結案 | Freelancer 身份 | complete | 403 ForbiddenError |
| P10-E03 | 分數超出範圍 | completion_score=0 | complete | 400 ValidationError (ge=1) |
| P10-E04 | 分數超出範圍 | completion_score=6 | complete | 400 ValidationError (le=5) |
| P10-E05 | 重複結案 | 已 completed | complete | 400 StateConflictError (terminal) |

### 11.3 結案後限制

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P10-R01 | 結案後不可建立里程碑 | completed project | POST milestones | 403/400 |
| P10-R02 | 結案後不可再投標 | completed project | POST quotes | 400 |
| P10-R03 | 取消後不可恢復 | cancelled project | 任何狀態轉換 | 400 StateConflictError (terminal) |

---

## 12. Phase 11 — 爭議流程

### 狀態機: Milestone `submitted/funded → disputed`，Project `active → disputed`

### 12.1 Happy Path

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P11-01 | 業主提起爭議 (submitted) | submitted milestone + Client | `POST /milestones/{id}/dispute` {type:"quality_issue", description:"品質不符"} | Milestone → `disputed` |
| P11-02 | 接案者提起爭議 (funded) | funded milestone + Freelancer | `POST /milestones/{id}/dispute` | Milestone → `disputed` |
| P11-03 | 爭議後退款 | disputed → funded escrow | `POST /escrow/{id}/refund` {reason:"爭議裁定退款"} | Escrow → `refunded` |
| P11-04 | 退款金額正確 | refund escrow (amount=10000) | refund | refund 全額退還 |
| P11-05 | 退款記錄 | refund 後 | 查看 escrow | refunded_at 有值，metadata 含 reason |

### 12.2 Error Cases

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P11-E01 | pending milestone 爭議 | pending milestone | dispute | 409 StateConflictError (只能 funded/submitted) |
| P11-E02 | 已 accepted 爭議 | accepted milestone | dispute | 409 StateConflictError |
| P11-E03 | 已 released 爭議 | released milestone | dispute | 409 StateConflictError |
| P11-E04 | 重複爭議 | disputed milestone | dispute 再次 | 409 StateConflictError |
| P11-E05 | 退款非 funded 的 escrow | released escrow | refund | 409 StateConflictError |
| P11-E06 | 退款 pending escrow | pending escrow | refund | 409 StateConflictError |

### 12.3 爭議後影響

| # | 測試案例 | 前置條件 | 操作 | 預期結果 |
|---|---------|---------|------|---------|
| P11-I01 | 爭議後不可 approve | disputed milestone | approve | 409 StateConflictError |
| P11-I02 | 爭議後不可 revision | disputed milestone | revision | 409 StateConflictError |
| P11-I03 | 爭議後不可 submit | disputed milestone | submit | 409 StateConflictError |

---

## 13. Phase 12 — 端對端完整流程 (Happy Path)

### E2E-01: 完整接案流程 (單一里程碑)

```
步驟 1: 業主建立專案 (draft)
步驟 2: 業主發布專案 (published)
步驟 3: 接案者提交報價 (submitted)
步驟 4: 業主接受報價 → Project (active)，freelancer_id 寫入
步驟 5: 業主生成合約 (draft)
步驟 6: 業主簽署合約 (pending_signature)
步驟 7: 接案者簽署合約 (active)
步驟 8: 業主建立里程碑 (pending)
步驟 9: 業主入金 (pending → funded)，Escrow (pending → funded)
步驟 10: 接案者上傳檔案 → 取得 attachment_id
步驟 11: 接案者提交交付物 (funded → submitted)
步驟 12: 業主勾選全部 checklist (status_light=green)
步驟 13: 業主驗收通過 (submitted → accepted)，payment captured
步驟 14: 釋放款項 (Escrow funded → released)
步驟 15: 業主結案 (active → completed)，completion_score=5
步驟 16: 驗證審計日誌完整性
```

**驗證項目:**
- [ ] 每一步的狀態轉換正確
- [ ] Project 的 total_amount, freelancer_id, accepted_quote_id 正確
- [ ] Contract 有 2 個 signature，status=active
- [ ] Milestone 的 payment_id, submitted_at, accepted_at 正確
- [ ] Escrow 的 platform_fee, freelancer_payout 計算正確
- [ ] Deliverable 的 sha256 驗證 valid=true
- [ ] Audit logs 記錄每個關鍵操作
- [ ] 所有 audit log hash 驗證完整性 valid=true

### E2E-02: 完整接案流程 (多里程碑)

```
步驟 1~7: 同 E2E-01 (建案 → 投標 → 合約)
步驟 8: 建立 3 個里程碑 (30%, 30%, 40%)
步驟 9~14: 里程碑 1 — 入金 → 交付 → 驗收 → 撥款
步驟 15~20: 里程碑 2 — 入金 → 交付 → 驗收 → 撥款
步驟 21~26: 里程碑 3 — 入金 → 交付 → 驗收 → 撥款
步驟 27: 結案 (active → completed)
```

**驗證項目:**
- [ ] 3 筆里程碑各自獨立走完流程
- [ ] 各 Escrow 金額分別正確 (含手續費)
- [ ] 全部 released 後餘額 balance=0
- [ ] 總 released = total_amount × 0.95

### E2E-03: 含修改循環的流程

```
步驟 1~11: 同 E2E-01 (到接案者提交)
步驟 12: 業主要求修改 (revision)
步驟 13: 接案者重新上傳 + 提交 (version 2)
步驟 14: 業主再次要求修改 (revision_count=2)
步驟 15: 接案者第三次提交 (version 3)
步驟 16: 業主全勾選 → approve
步驟 17: release → complete
```

**驗證項目:**
- [ ] revision_count == 2
- [ ] deliverable 有 3 個 version (1, 2, 3)
- [ ] 每次 revision 後 checklist 重置
- [ ] 最終 approve 只捕捉一次付款

---

## 14. Phase 13 — 端對端異常流程

### E2E-E01: 業主中途取消專案

```
步驟 1: 建案 → 發布 → 投標 → 接受 → Project active
步驟 2: 業主取消專案 (active → cancelled)
步驟 3: 驗證後續操作全部失敗:
  - 不可建立合約
  - 不可建立里程碑
  - 不可再投標
```

### E2E-E02: 入金後爭議退款

```
步驟 1~9: 同 E2E-01 (到入金完成)
步驟 10: 接案者提交交付物 (submitted)
步驟 11: 業主提起爭議 (disputed)
步驟 12: 驗證: 不可 approve/revision/submit
步驟 13: 退款 (refund)
步驟 14: 驗證: Escrow refunded，balance 歸零
```

### E2E-E03: 多人投標只接受一人

```
步驟 1: 發布專案
步驟 2: Freelancer A 投標
步驟 3: Freelancer B 投標
步驟 4: 業主 shortlist A 和 B → Project negotiating
步驟 5: 業主 accept A → Project active
步驟 6: 業主 reject B → B quote rejected
步驟 7: 驗證: Project.freelancer_id == A.id
步驟 8: 驗證: A 的 quote accepted，B 的 quote rejected
```

### E2E-E04: 接案者撤回投標

```
步驟 1: 發布專案
步驟 2: Freelancer 投標
步驟 3: Freelancer 撤回 → withdrawn
步驟 4: 驗證: 可重新投標 (new quote)
步驟 5: 業主接受新報價
```

### E2E-E05: 合約未完成簽署就嘗試操作

```
步驟 1: Active project + 合約 draft
步驟 2: 嘗試建立里程碑 → 視實作：成功或需合約 active
步驟 3: Client 簽 → pending_signature
步驟 4: 嘗試里程碑 → 視實作
步驟 5: Freelancer 簽 → active
步驟 6: 建立里程碑成功
```

---

## 15. 附錄：測試基礎設施

### 15.1 建議的新 conftest.py 補充

```python
import pytest

# ── 擴展的 Fixtures ─────────────────────────────

@pytest.fixture
def freelancer_user_2():
    return {"id": "user_freelancer_002", "role": "freelancer"}

@pytest.fixture
async def published_project_fixture(client_user):
    """建立並發布一個專案"""
    from services import project_service
    proj = await project_service.create({
        "client_id": client_user["id"],
        "title": "測試專案",
        "description": "這是測試用專案描述",
        "budget_min": 50000,
        "budget_max": 100000,
    }, client_user["id"])
    return await project_service.publish(proj["id"], client_user["id"])

@pytest.fixture
async def active_project_fixture(published_project_fixture, freelancer_user):
    """發布 → 投標 → 接受 → Active"""
    from services import quote_service, project_service
    quote = await quote_service.create(
        published_project_fixture["id"],
        freelancer_user["id"],
        {"amount": 80000, "duration_weeks": 4, "summary": "我有豐富的開發經驗，可以完成此專案"}
    )
    await quote_service.update_status(
        published_project_fixture["id"],
        quote["id"],
        "user_client_001",
        {"status": "accepted"}
    )
    return await project_service.get_by_id(published_project_fixture["id"])

@pytest.fixture
async def signed_contract_fixture(active_project_fixture, client_user, freelancer_user):
    """Active project + 雙方已簽合約"""
    from services import contract
    c = await contract.generate(active_project_fixture["id"], client_user["id"])
    await contract.sign(c["id"], client_user["id"], {"agreed_to_terms": True})
    await contract.sign(c["id"], freelancer_user["id"], {"agreed_to_terms": True})
    return c

@pytest.fixture
async def funded_milestone_fixture(signed_contract_fixture, active_project_fixture, client_user):
    """已簽合約 + 已入金里程碑"""
    from services import milestone
    ms = await milestone.create(
        active_project_fixture["id"],
        client_user["id"],
        {
            "title": "前端頁面開發",
            "amount": 40000,
            "checklist": [
                {"item": "首頁 RWD 完成"},
                {"item": "後台管理頁面完成"},
                {"item": "API 串接完成"}
            ]
        }
    )
    await milestone.handle_payment_authorized(ms["id"], "NP_test_trade_001")
    return await milestone.get_by_id(ms["id"])
```

### 15.2 測試檔案結構

```
tests/
├── conftest.py                          # 共用 fixtures + clean_stores
├── TEST_PLAN_E2E_FLOW.md              # 本文件
│
├── test_batch1_spec.py                  # (既有) AI 規格 19 cases
├── test_batch2_milestone_escrow.py      # (既有) 里程碑+託管 21 cases
├── test_batch3_contract_audit.py        # (既有) 合約+審計+交付 21 cases
├── test_batch4_newebpay_file.py         # (既有) 金流+檔案 19 cases
│
├── test_phase1_project.py               # 🆕 業主發案 (~14 cases)
├── test_phase2_quote.py                 # 🆕 接案者投標 (~10 cases)
├── test_phase3_quote_review.py          # 🆕 業主審核+接受 (~12 cases)
├── test_phase4_contract.py              # 🆕 合約簽署 (~12 cases)
├── test_phase5_milestone_crud.py        # 🆕 里程碑 CRUD (~11 cases)
├── test_phase6_escrow_funding.py        # 🆕 儲值/入金 (~10 cases)
├── test_phase7_deliverable.py           # 🆕 交付物上傳 (~12 cases)
├── test_phase8_acceptance.py            # 🆕 驗收通過/修改 (~16 cases)
├── test_phase9_release.py               # 🆕 撥款 (~7 cases)
├── test_phase10_completion.py           # 🆕 結案 (~8 cases)
├── test_phase11_dispute.py              # 🆕 爭議 (~12 cases)
├── test_e2e_happy_path.py              # 🆕 端對端完整流程 (~5 cases)
├── test_e2e_error_flows.py             # 🆕 端對端異常 (~5 cases)
│
└── smoke_payment_flow.py               # (既有) 金流煙霧測試
```

### 15.3 測試案例統計

| Phase | 描述 | Happy | Error | Boundary/Integration | 小計 |
|-------|------|-------|-------|---------------------|------|
| Phase 1 | 業主發案 | 8 | 6 | 5 | **19** |
| Phase 2 | 接案者投標 | 5 | 7 | 3 | **15** |
| Phase 3 | 審核與接受 | 7 | 5 | 5 | **17** |
| Phase 4 | 合約簽署 | 6 | 6 | 3 | **15** |
| Phase 5 | 決定里程碑 | 6 | 5 | 2 | **13** |
| Phase 6 | 儲值/入金 | 6 | 5 | 4 | **15** |
| Phase 7 | 交付物上傳 | 6 | 6 | 3 | **15** |
| Phase 8 | 驗收通過/修改 | 9 | 7 | 3 | **19** |
| Phase 9 | 撥款 | 4 | 3 | 0 | **7** |
| Phase 10 | 結案 | 2 | 5 | 3 | **10** |
| Phase 11 | 爭議流程 | 5 | 6 | 3 | **14** |
| Phase 12 | E2E Happy Path | 3 | 0 | 0 | **3** |
| Phase 13 | E2E Error Flows | 5 | 0 | 0 | **5** |
| **Total** | | **72** | **61** | **34** | **~167** |

### 15.4 執行優先順序

| 優先級 | Phase | 理由 |
|--------|-------|------|
| P0 (最高) | Phase 12 E2E Happy Path | 確保核心流程可跑通 |
| P0 | Phase 6 + Phase 8 + Phase 9 | 金流相關，風險最高 |
| P1 | Phase 1 + Phase 2 + Phase 3 | 業務核心入口 |
| P1 | Phase 4 + Phase 5 | 合約與里程碑基礎 |
| P1 | Phase 11 | 爭議流程影響金流安全 |
| P2 | Phase 7 + Phase 10 | 交付與結案 |
| P2 | Phase 13 E2E Error Flows | 異常場景覆蓋 |

---

## 審計日誌驗證 (跨 Phase)

每個 Phase 完成後應驗證相關 audit log:

| 操作 | 預期 action | 關鍵 metadata |
|------|------------|---------------|
| 合約生成 | `contract_generated` | contract_id, final_doc_hash |
| 合約簽署 | `contract_signed` | contract_id, role, signature_hash |
| 里程碑入金 | `milestone_funded` / `escrow.funded` | milestone_id, amount, trade_no |
| 交付物提交 | `delivery_submitted` | delivery_id, file_name, sha256 |
| 里程碑驗收 | `milestone_approved` | milestone_id, amount |
| 要求修改 | `milestone_revision_requested` | milestone_id, reason |
| 爭議提起 | `dispute_raised` | milestone_id, type, description |
| 款項釋放 | `escrow.released` | escrow_id, freelancer_payout |
| 退款 | `escrow.refunded` | escrow_id, amount, reason |
| Hash 完整性 | `verify_integrity` 回傳 valid=true | 所有 log 的 curr_hash 驗證通過 |
