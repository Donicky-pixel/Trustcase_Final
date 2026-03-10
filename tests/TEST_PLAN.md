# TrustCase API — 四批次升級測試計畫

## 1. 概覽

| 項目 | 說明 |
|------|------|
| 測試範圍 | Batch 1-4 全部 12 個 service 的升級 |
| 測試框架 | pytest + pytest-asyncio |
| 測試模式 | **in-memory（不需要 Supabase / OpenAI）** |
| 測試案例 | **60 個** test cases，覆蓋所有核心流程 |
| 執行時間 | < 5 秒（全部 in-memory，無 I/O） |

---

## 2. 環境準備

### 2.1 安裝 dependencies

```bash
cd trustcase

# 建議用 venv
python -m venv venv
source venv/bin/activate     # Mac/Linux
# venv\Scripts\activate      # Windows

# 安裝 dependencies
pip install fastapi pydantic pydantic-settings python-dotenv
pip install pytest pytest-asyncio
```

### 2.2 確認目錄結構

```
trustcase/
├── app/
│   ├── services/          ← 被測試的對象
│   ├── core/
│   ├── api/v1/
│   └── schemas/
├── tests/
│   ├── conftest.py        ← 共用 fixtures
│   ├── test_batch1_spec.py
│   ├── test_batch2_milestone_escrow.py
│   ├── test_batch3_contract_audit_deliverable.py
│   └── test_batch4_newebpay_file.py
└── pytest.ini
```

### 2.3 不需要的東西

- ❌ 不需要 Supabase 連線
- ❌ 不需要 OpenAI API key
- ❌ 不需要藍新金流帳號
- ❌ 不需要 S3 bucket

conftest.py 會自動移除這些環境變數，所有 service 走 in-memory fallback。

---

## 3. 執行測試

### 3.1 跑全部測試

```bash
pytest -v
```

### 3.2 跑單一 Batch

```bash
# Batch 1: Spec
pytest tests/test_batch1_spec.py -v

# Batch 2: Milestone + Escrow
pytest tests/test_batch2_milestone_escrow.py -v

# Batch 3: Contract + Audit + Deliverable
pytest tests/test_batch3_contract_audit_deliverable.py -v

# Batch 4: NewebPay + File
pytest tests/test_batch4_newebpay_file.py -v
```

### 3.3 跑單一 test class

```bash
# 例如只跑 milestone 狀態機
pytest tests/test_batch2_milestone_escrow.py::TestMilestoneStateMachine -v

# 只跑 audit 驗證
pytest tests/test_batch3_contract_audit_deliverable.py::TestAudit -v
```

### 3.4 跑到第一個失敗就停

```bash
pytest -x -v
```

---

## 4. 測試案例詳細

### 4.1 Batch 1 — SpecService（16 cases）

| # | Test Class | Test Case | 驗證項目 |
|---|-----------|-----------|---------|
| 1 | TestSpecGenerate | test_generate_returns_user_stories | spec_json 包含 user_stories, total_hours, budget |
| 2 | | test_generate_each_story_has_ac | 每個 story 有 id, title, acceptance_criteria (≥1) |
| 3 | | test_generate_content_hash_sha256 | hash 格式 = sha256:{64 hex} |
| 4 | | test_generate_empty_description_raises | 空描述 → MissingParameterError |
| 5 | | test_generate_version_increments | 同 project 多次生成 version +1 |
| 6 | | test_generate_with_budget_range | 帶 budget 時不被覆蓋 |
| 7 | | test_generate_forbidden_for_non_owner | 非 owner → ForbiddenError |
| 8 | TestSpecConfirm | test_confirm_changes_status | draft → confirmed |
| 9 | | test_confirm_already_confirmed_raises | 重複 confirm → StateConflictError |
| 10 | | test_confirm_not_found_raises | 不存在 → NotFoundError |
| 11 | TestSpecChat | test_chat_returns_reply_and_suggestions | 回傳有 reply + suggestions |
| 12 | | test_chat_empty_message_raises | 空訊息 → MissingParameterError |
| 13 | | test_chat_keyword_login | 登入關鍵字 → 認證相關回覆 |
| 14 | | test_chat_keyword_payment | 付款關鍵字 → 金流相關回覆 |
| 15 | TestSpecEstimate | test_estimate_from_description | description 估算 confidence ≤ 0.6 |
| 16 | | test_estimate_from_spec_id | spec_id 估算 confidence ≥ 0.7 |

另外 TestSpecEstimate 還有 complexity_high 和 no_input_raises，TestSpecQuery 有 get_by_id 和 get_by_project_sorted。

**BDD 對應:** epic_spec.feature §US-SPEC-001, §US-SPEC-002

---

### 4.2 Batch 2 — Milestone + Escrow（20 cases）

#### Milestone 狀態機測試

| # | Test | 前置狀態 | 操作 | 預期結果 |
|---|------|---------|------|---------|
| 1 | test_create_milestone | — | create | status=pending, 有 checklist |
| 2 | test_create_missing_title_raises | — | create(title="") | MissingParameterError |
| 3 | test_create_negative_amount_raises | — | create(amount=-100) | ValidationError |
| 4 | test_create_forbidden_non_participant | — | outsider create | ForbiddenError |
| 5 | test_list_by_project_sorted | — | list | 按 sequence 排序 |
| 6 | test_fund_milestone | pending | fund | checkout_url 回傳 |
| 7 | test_fund_non_pending_raises | funded | fund | StateConflictError |
| 8 | test_payment_authorized_changes_to_funded | pending | webhook | status=funded |
| 9 | test_submit_delivery | funded | submit | status=submitted |
| 10 | test_submit_delivery_freelancer_only | funded | client submit | ForbiddenError |
| 11 | test_approve_requires_all_checklist_green | submitted | approve (1/3 checked) | BusinessRuleError |
| 12 | test_full_happy_path | — | create→fund→submit→check all→approve | status=approved |
| 13 | test_revision_resets_to_funded | submitted | revision | status=funded |
| 14 | test_dispute_from_submitted | submitted | dispute | status=dispute |

#### Escrow 測試

| # | Test | 驗證 |
|---|------|------|
| 15 | test_create_checkout | 回傳 escrow_id + checkout_url |
| 16 | test_confirm_funded | pending → funded |
| 17 | test_release | funded → released + transfer |
| 18 | test_release_not_funded_raises | pending → release → StateConflictError |
| 19 | test_refund | funded → refunded + reason |
| 20 | test_get_balance | funded 金額反映在 balance |
| 21 | test_idempotent_confirm | 重複 confirm 不報錯 |

**BDD 對應:** epic_transaction.feature §US-TXN-001 ~ §US-TXN-005

---

### 4.3 Batch 3 — Contract + Audit + Deliverable（19 cases）

#### Audit 測試

| # | Test | 驗證 |
|---|------|------|
| 1 | test_log_action_returns_hash | 回傳有 id + sha256 hash |
| 2 | test_hash_is_deterministic | 同 payload 不同 key 順序 → 同 hash |
| 3 | test_get_by_project | 過濾 project_id |
| 4 | test_get_by_project_filter_action | 過濾 action |
| 5 | test_verify_integrity_valid | 未篡改 → valid=true |
| 6 | test_verify_integrity_tampered | 篡改 → valid=false |
| 7 | test_pagination | 25 筆 limit=10 → has_more + cursor |

#### Contract 測試

| # | Test | 驗證 |
|---|------|------|
| 8 | test_generate_contract | status=draft + content_hash |
| 9 | test_generate_with_custom_terms | 自訂 terms 正確寫入 |
| 10 | test_generate_forbidden_non_client | 非 client → ForbiddenError |
| 11 | test_sign_client_then_freelancer | client簽→pending, freelancer簽→active |
| 12 | test_sign_without_agree_raises | agreed=false → ValidationError |
| 13 | test_sign_duplicate_raises | 簽兩次 → StateConflictError |
| 14 | test_no_duplicate_active_contract | 已有 active → 不能再建 |
| 15 | test_get_by_project | 查得到 |
| 16 | test_outsider_cannot_view | 非參與者 → ForbiddenError |

#### Deliverable 測試

| # | Test | 驗證 |
|---|------|------|
| 17 | test_submit_delivery | sha256 hash + file_size 正確 |
| 18 | test_file_too_large_raises | > 50MB → 400 |
| 19 | test_invalid_mime_type_raises | 非白名單 → 400 |
| 20 | test_verify_hash | verified=true |
| 21 | test_get_by_milestone | 列出所有交付物 |

**BDD 對應:** epic_audit.feature, epic_rescue.feature

---

### 4.4 Batch 4 — NewebPay + File（20 cases）

#### NewebPay 測試

| # | Test | 驗證 |
|---|------|------|
| 1 | test_create_payment | payment_id + order_no + checkout_url |
| 2 | test_handle_notify_success | SUCCESS → authorized |
| 3 | test_handle_notify_failure | FAIL → failed |
| 4 | test_handle_notify_unknown_order | 不存在 → error |
| 5 | test_capture_payment | authorized → captured |
| 6 | test_capture_not_authorized_fails | pending → error |
| 7 | test_refund_payment | 全額退款 |
| 8 | test_refund_partial_amount | 部分退款 |
| 9 | test_get_by_milestone | 查詢正確 |
| 10 | test_full_payment_flow | create → notify → capture 完整流程 |

#### File 測試

| # | Test | 驗證 |
|---|------|------|
| 11 | test_upload_file | file_url + content_hash 回傳 |
| 12 | test_upload_too_large_raises | > 50MB → 400 |
| 13 | test_upload_bad_mime_raises | 非白名單 → 400 |
| 14 | test_get_by_id | 查得到 |
| 15 | test_get_by_id_not_found | 查不到 → None |
| 16 | test_list_by_context | 按 context + related_id 過濾 |
| 17 | test_delete | 刪除後查不到 |
| 18 | test_download_url_fallback | 沒 Storage → mock URL |
| 19 | test_content_hash_consistency | 同內容 → 同 hash |

---

## 5. 預期輸出

### 全部通過時

```
tests/test_batch1_spec.py::TestSpecGenerate::test_generate_returns_user_stories PASSED
tests/test_batch1_spec.py::TestSpecGenerate::test_generate_each_story_has_ac PASSED
...
tests/test_batch4_newebpay_file.py::TestFile::test_content_hash_consistency PASSED

========== 60 passed in 3.21s ==========
```

### 如果有失敗

```
FAILED tests/test_batch2_milestone_escrow.py::TestMilestoneStateMachine::test_full_happy_path
    - AssertionError: assert 'funded' == 'submitted'

上面表示 submit_delivery 沒有正確改狀態，去 milestone.py 的 submit_delivery 函式檢查。
```

---

## 6. 疑難排解

### 問題: ModuleNotFoundError

```bash
# 確認 Python path 有包含 app/
PYTHONPATH=app pytest -v

# 或者用 Windows
set PYTHONPATH=app && pytest -v
```

### 問題: No module named 'supabase'

不影響測試。conftest.py 已經移除了 SUPABASE_URL，database.py 會跳過 import。

如果仍然報錯，裝一下 stub：

```bash
pip install supabase
```

### 問題: ScopeMismatch 或 asyncio 相關

```bash
pip install pytest-asyncio
```

確認 pytest.ini 有 `asyncio_mode = auto`。

---

## 7. 後續：Supabase 整合測試

當你拿到 Supabase 連線後，可以跑整合測試：

```bash
# 設定環境變數
export SUPABASE_URL=https://xxx.supabase.co
export SUPABASE_KEY=eyJ...

# 先跑 migration
# 在 Supabase SQL Editor 貼上：
#   supabase/migrations/20260302_contracts_audit_logs.sql
#   supabase/migrations/20260302_files.sql

# 跑測試（這次會走真實 DB）
pytest -v
```

如果要測 OpenAI：

```bash
export OPENAI_API_KEY=sk-...
pytest tests/test_batch1_spec.py -v -k "generate"
# 注意: 有 API key 時 generate 會打真實 API，結果不可預測
# 但 validate_spec() 會確保格式正確
```

---

## 8. Coverage 對照表

| Service | 檔案 | Test Cases | 狀態 |
|---------|------|-----------|------|
| spec.py | test_batch1 | 16+ | ✅ generate/confirm/chat/estimate/query |
| milestone.py | test_batch2 | 14 | ✅ CRUD + 完整狀態機 + 權限 |
| escrow.py | test_batch2 | 7 | ✅ checkout/fund/release/refund/balance |
| audit.py | test_batch3 | 7 | ✅ log/query/pagination/integrity |
| contract.py | test_batch3 | 9 | ✅ generate/sign/duplicate/query/permission |
| deliverable.py | test_batch3 | 5 | ✅ submit/validate/verify/query |
| newebpay.py | test_batch4 | 10 | ✅ create/notify/capture/refund/flow |
| file.py | test_batch4 | 9 | ✅ upload/validate/delete/download/query |
