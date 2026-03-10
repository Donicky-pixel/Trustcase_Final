# TrustCase 接案流程 — 問題修復計畫

> 根據 `tests/TEST_PLAN_E2E_FLOW.md` 測試計畫，對整個接案流程進行程式碼追蹤後，整理出的詳細修改步驟。
> 依照相依性排序，分 7 個階段。每階段內的步驟可平行處理。

---

## 目錄

- [階段 0：修復測試基礎設施](#階段-0修復測試基礎設施)
- [階段 1：清除架構衝突](#階段-1清除架構衝突)
- [階段 2：修復安全漏洞](#階段-2修復安全漏洞)
- [階段 3：修復核心業務邏輯](#階段-3修復核心業務邏輯)
- [階段 4：修復 Checklist / 驗收邏輯](#階段-4修復-checklist--驗收邏輯)
- [階段 5：修復資料驗證與錯誤處理](#階段-5修復資料驗證與錯誤處理)
- [階段 6：修復測試與 Service 欄位名稱不匹配](#階段-6修復測試與-service-欄位名稱不匹配)
- [階段 7：補充缺失的業務規則](#階段-7補充缺失的業務規則)
- [執行順序總覽](#執行順序總覽)

---

## 階段 0：修復測試基礎設施

> 目標：讓測試能跑起來。目前所有 81 個測試全部 ERROR。

### Step 0-1：解決 `boto3` import 導致所有測試崩潰

**問題**：`services/__init__.py:7` 匯入 `upload_service`，而 `deliverable.py:25` 直接 `import boto3`，測試環境未安裝 boto3，所有測試 ERROR。

**修改檔案與步驟**：

1. **`app/services/__init__.py`**
   - 移除 `upload_service` 和 `milestone_service` 的 import（它們不應在 package init 被強制匯入）
   - 改為 lazy import 或直接移除，各 route 自行 import 需要的 service

2. **`app/services/deliverable.py:25`**
   - 將 `import boto3` 改為在函式內部 import（lazy），或包在 `try/except ImportError` 中
   - 模式參考 `database.py` 的做法：測試模式下跳過

---

### Step 0-2：修正 EventBus 雙字典問題

**問題**：`__new__` 建立 `self.subscribers`（dict），`__init__` 建立 `self._subscribers`（defaultdict）。`subscribe()` 寫前者，`publish()` 讀後者，事件永遠傳不到。

**修改檔案與步驟**：

**`app/core/event_bus.py`**

1. 刪除 `__new__` 中的 `cls._instance.subscribers = {}` (line 49)
2. 統一使用 `self._subscribers`（`__init__` 中的 defaultdict）
3. 修改 `subscribe()` (line 52-56)：改為寫入 `self._subscribers[event_name].append(handler)`
4. 修改 `emit()` (line 59-74)：改為讀取 `self._subscribers`
5. 或者更乾淨的做法：刪除 `emit()` 方法，全部統一用 `publish()` + `subscribe()`

---

## 階段 1：清除架構衝突

> 目標：消除重複 service、重複 route、不相容的狀態枚舉。

### Step 1-1：刪除廢棄的 `milestone_service.py`

**問題**：`milestone_service.py` 沒有被任何 route 使用，但定義了不相容的狀態枚舉（`approved` vs DB 的 `accepted`，`dispute` vs DB 的 `disputed`）。兩套 service 各有獨立的 in-memory store，資料不互通。

**修改檔案與步驟**：

1. **`app/services/milestone_service.py`**
   - 整個檔案刪除（或重命名為 `_milestone_service_deprecated.py`）

2. **`app/services/__init__.py`**
   - 移除 `milestone_service` 的 import 和 `__all__` entry

---

### Step 1-2：修正 `milestone_states.py` 枚舉對齊 DB

**問題**：`MilestoneStatus` enum 用 `approved`/`dispute`，但 DB enum 是 `accepted`/`disputed`，且缺少 `revision_requested`, `in_progress`, `cancelled`。

**修改檔案與步驟**：

**`app/models/milestone_states.py`**

1. 修改 `MilestoneStatus` enum：
   - `approved = "approved"` → `accepted = "accepted"`
   - `dispute = "dispute"` → `disputed = "disputed"`
   - 新增 `revision_requested = "revision_requested"`
   - 新增 `in_progress = "in_progress"`
   - 新增 `cancelled = "cancelled"`
2. 更新 `ALLOWED_TRANSITIONS`：
   - `submitted` 的允許列表改為 `[accepted, revision_requested, disputed]`
   - `accepted` (原 `approved`) 允許 `[released]`
   - 新增 `revision_requested → [submitted]`（允許重新提交）
   - 新增 `disputed → []`（terminal state）
   - 新增 `cancelled → []`（terminal state）

---

### Step 1-3：消除 `POST /milestones/{id}/submit` 重複路由

**問題**：`milestones.py:79` 和 `deliverables.py:15` 定義了相同路徑，且 `deliverables.py` 的呼叫簽名與 service 不匹配（route 傳 `attachment_id`，service 期望 `file_content` bytes，執行時必定 TypeError）。

**修改檔案與步驟**（方案 A，推薦）：

**`app/api/v1/deliverables.py`**
- 刪除 `submit_delivery` endpoint (lines 15-34)
- 只保留 `GET /deliverables/{id}`, `GET /deliverables/{id}/verify`, `GET /milestones/{id}/deliverables`

---

### Step 1-4：修復 `deliverable.py` service 的 `submit()` 參數簽名

**問題**：即使 Step 1-3 移除了重複路由，`deliverable.py` 的 `submit()` 仍被測試直接呼叫，參數簽名需修正。

**修改檔案與步驟**：

**`app/services/deliverable.py:48-55`**
- 修改 `submit()` 使其接受 `attachment_id` 參數
- 從 attachments 表（或 in-memory store）查詢 file metadata（url, filename, file_size, mime_type, sha256）
- 用查詢到的 metadata 建立 deliverable 記錄
- 或者：在測試中改為直接呼叫 `milestone.submit_delivery()` 而不是 `deliverable.submit()`

---

## 階段 2：修復安全漏洞

> 目標：補齊所有缺失的授權檢查與存取控制。

### Step 2-1：專案操作加入所有權檢查

**問題**：任何 Client 身份都能修改/刪除/發布/關閉/完成任何專案。`require_client` 只確認使用者是 Client 角色，但從未比對 `current_user["id"]` 與 `project["client_id"]`。

**修改檔案與步驟**：

**`app/api/v1/projects.py`**

每個需要授權的 endpoint 都加入一段邏輯：

```python
project = await project_service.get_project(project_id)
if project["client_id"] != current_user["id"]:
    raise ForbiddenError("Only the project owner can perform this action")
```

需要修改的 endpoints（共 5 個）：
- `update_project` (line 124)
- `delete_project` (line 138)
- `publish_project` (line 155)
- `close_project` (line 168)
- `complete_project` (line 181)

---

### Step 2-2：報價審核加入專案所有權檢查

**問題**：任何 Client 可接受/拒絕/shortlist 任何專案的報價。也可以查看任何專案的報價列表（line 33 有 TODO 註解承認此問題）。

**修改檔案與步驟**：

**`app/api/v1/quotes.py`**

1. `update_quote_status` endpoint (line 66)：
   - 查詢 project，比對 `project["client_id"] == current_user["id"]`
   - 不符則 `raise ForbiddenError("Only the project owner can update quote status")`

2. `get_quotes` endpoint (line 27)：
   - 同樣加入 project 所有權驗證
   - 移除 line 33 的 TODO 註解

---

### Step 2-3：Escrow release/refund 加入授權檢查

**問題**：任何使用者只要知道 `escrow_id` 就能釋放款項或退款。

**修改檔案與步驟**：

1. **`app/api/v1/escrow.py`**
   - `release` endpoint：透過 escrow → milestone → project 鏈路查出 project，驗證 `user_id == project.client_id`
   - `refund` endpoint：同上，驗證是專案參與者

2. **`app/services/escrow.py`**
   - `release()` (line 142)：加入參數或內部查詢 milestone → project 做授權驗證
   - `refund()` (line 196)：同上

---

### Step 2-4：測試 Webhook 端點加入環境限制

**問題**：`POST /webhooks/newebpay/test` 在生產環境可被利用偽造付款成功通知，直接將里程碑標記為 funded。

**修改檔案與步驟**：

**`app/api/v1/webhooks_payment.py:49-60`**

加入環境判斷，兩種方案擇一：

方案 A — 條件式註冊路由：
```python
if os.environ.get("DEBUG") == "true" or os.environ.get("TESTING"):
    @router.post("/webhooks/newebpay/test")
    async def newebpay_test_webhook(body: dict):
        ...
```

方案 B — 函式內部檢查：
```python
if not (settings.debug or os.environ.get("TESTING")):
    raise HTTPException(403, "Test endpoint disabled in production")
```

---

### Step 2-5：防止建立專案時繞過 draft 狀態

**問題**：`ProjectCreateRequest.status` 允許呼叫者傳入 `"active"` 等任意狀態值。

**修改檔案與步驟**：

1. **`app/schemas/project.py:33`**
   - 移除 `status` 欄位，或改為 `status: Literal["draft"] = "draft"`

2. **`app/services/project_service.py`** (`create_project` 方法)
   - 強制覆寫：`clean_data["status"] = "draft"`，不論呼叫者傳什麼

---

## 階段 3：修復核心業務邏輯

> 目標：修復接案流程中斷裂的關鍵環節。

### Step 3-1：修復 `revision_requested` 後無法重新提交

**問題**：`submit_delivery()` 只允許 `status == "funded"`，revision 後狀態是 `revision_requested`，接案者卡死，整個修改→重交→驗收循環斷裂。

**修改檔案與步驟**：

**`app/services/milestone.py:326`**

```python
# 原本
if ms["status"] != "funded":
# 改為
if ms["status"] not in ("funded", "revision_requested"):
```

---

### Step 3-2：修復 Shortlist 第二筆報價失敗

**問題**：`negotiating → negotiating` 不在 TRANSITION_MAP。第一次 shortlist 成功（published → negotiating），第二次 shortlist 400 錯誤。多人候選功能壞掉。

**修改檔案與步驟**：

**`app/api/v1/quotes.py:78-79`**

在呼叫 `update_status` 前先檢查現有狀態：
```python
if data.status == QuoteStatus.SHORTLISTED:
    project = await project_service.get_project(project_id)
    if project["status"] != ProjectStatus.NEGOTIATING.value:
        await project_service.update_status(project_id, ProjectStatus.NEGOTIATING)
```

---

### Step 3-3：接受報價後自動拒絕其他報價

**問題**：Accept 一筆 quote 後，其他 submitted/viewed/shortlisted 的 quotes 仍維持原狀態，產生懸掛的活躍報價。

**修改檔案與步驟**：

**`app/api/v1/quotes.py`**（`update_quote_status` 函式，line 80-89 的 ACCEPTED 分支末尾）

在 accept 成功後加入：
```python
all_quotes = await quote_service.get_project_quotes(project_id)
for q in all_quotes:
    if q["id"] != quote_id and q["status"] not in ("accepted", "rejected", "withdrawn"):
        await quote_service.update_quote_status(q["id"], QuoteStatus.REJECTED, "另一報價已被接受")
```

---

### Step 3-4：接受報價的操作改為原子性

**問題**：先 `update_project`（寫入 accepted_quote_id, freelancer_id, total_amount），再 `update_status`（改 ACTIVE）。若第二步失敗，專案處於不一致狀態。

**修改檔案與步驟**：

**`app/api/v1/quotes.py:80-89`**

將 `update_project` 和 `update_status` 合併為一次呼叫：
```python
update_fields["status"] = ProjectStatus.ACTIVE.value
await project_service.update_project(project_id, update_fields)
```

或在 `app/services/project_service.py` 中新增 `accept_quote()` 方法，一次性更新所有欄位（含 status）。

---

### Step 3-5：投標前檢查專案狀態

**問題**：可以向 draft/completed/cancelled 的專案投標。`submit_quote` 未檢查 project status。

**修改檔案與步驟**：

**`app/services/quote_service.py`**（`submit_quote` 方法開頭）

加入：
```python
project = supabase.table("projects").select("status").eq("id", project_id).execute()
if not project.data or project.data[0]["status"] not in ("published", "negotiating"):
    raise HTTPException(400, "只能對已發布的專案投標")
```

---

### Step 3-6：修復 Escrow 重複入金

**問題**：`create_checkout()` 不檢查同一 milestone 是否已有 pending/funded 的 escrow。可以對同一里程碑重複建立多筆 escrow 記錄。

**修改檔案與步驟**：

**`app/services/escrow.py:43`**（`create_checkout` 方法開頭）

加入檢查：
```python
existing = await get_by_milestone(milestone_id)
if existing and existing["status"] in ("pending", "funded"):
    raise StateConflictError(f"Milestone already has an escrow in '{existing['status']}' status")
```

---

### Step 3-7：修復里程碑 approve 後 Escrow 不連動

**問題**：`approve_milestone()` 呼叫 `newebpay.capture_payment()` 但不會呼叫 `escrow.release()`。里程碑變 `accepted` 但 escrow 仍是 `funded`，兩者狀態分歧。

**修改檔案與步驟**：

**`app/services/milestone.py:417-431`**（approve 成功、capture 成功後）

加入：
```python
from services import escrow
escrow_record = await escrow.get_by_milestone(milestone_id)
if escrow_record:
    await escrow.release(escrow_record["id"], user_id)
```

---

## 階段 4：修復 Checklist / 驗收邏輯

> 目標：讓驗收勾選功能在 DB 模式下正常運作。

### Step 4-1：Checklist 改用 DB 儲存

**問題**：`update_checklist()` 在 DB 模式下讀 `ms.get("checklist", [])` 永遠為空陣列。milestones 表沒有 `checklist` 欄位，整個 checklist 功能在生產環境無效。

**修改檔案與步驟**（方案 A，推薦，最簡單）：

1. **新增 migration SQL**：
   ```sql
   ALTER TABLE milestones ADD COLUMN IF NOT EXISTS checklist JSONB DEFAULT '[]';
   ```

2. **`app/services/milestone.py`**：
   - `create()` 的 DB 分支 (line ~97)：將 `data.get("checklist", [])` 寫入 milestones 表的 row
   - `update_checklist()`：DB 模式下用 Supabase 讀寫 milestones 表的 `checklist` 欄位
   - `request_revision()` 的 DB 分支 (line 446)：加入 checklist reset 邏輯

---

### Step 4-2：修復 Approve 繞過 checklist 的問題

**問題**：`if checklist and status_light != "green"` — checklist 為空時條件永遠為 False，approve 直接通過，無需任何驗收勾選。

**修改檔案與步驟**：

**`app/services/milestone.py:411-415`**

修改邏輯（在 Step 4-1 完成後）：
```python
checklist = ms.get("checklist", [])
if checklist:
    status_light = _compute_status_light(checklist)
    if status_light != "green":
        raise BusinessRuleError(...)
# 如果建立時沒有設定 checklist，仍允許 approve（可選：是否強制要有 checklist）
```

---

### Step 4-3：修復 Revision 在 DB 模式下不重置 checklist

**問題**：checklist reset（`item["checked"] = False`）只在 in-memory 分支執行（line 455-456），DB 模式跳過。

**修改檔案與步驟**：

**`app/services/milestone.py:444-456`**

在 `if _db():` 分支內加入 checklist reset：
```python
if _db():
    checklist = ms.get("checklist", [])
    for item in checklist:
        item["checked"] = False
    extra["checklist"] = checklist  # 寫回 DB
    extra["revision_count"] = (ms.get("revision_count", 0) or 0) + 1
```

---

## 階段 5：修復資料驗證與錯誤處理

> 目標：補齊缺失的驗證、統一錯誤格式、修正 key name 不一致。

### Step 5-1：加入 `budget_min > budget_max` 跨欄位驗證

**問題**：`ProjectCreateRequest` 和 `ProjectUpdateRequest` 只有個別欄位 `ge=0` 驗證，沒有跨欄位比較。`budget_min=100000, budget_max=50000` 會靜默通過。

**修改檔案與步驟**：

**`app/schemas/project.py`**

在 `ProjectCreateRequest` 和 `ProjectUpdateRequest` 加入 Pydantic `@model_validator`：
```python
@model_validator(mode="after")
def validate_budget(self):
    if self.budget_min is not None and self.budget_max is not None:
        if self.budget_min > self.budget_max:
            raise ValueError("budget_min 不可大於 budget_max")
    return self
```

---

### Step 5-2：里程碑金額驗證（不可為負數）

**問題**：`milestone.create()` 不驗證 amount，負數金額靜默接受。Pydantic schema 有 `ge=0` 但 service 層直接呼叫時會繞過。

**修改檔案與步驟**：

**`app/services/milestone.py:89`**（`create` 方法開頭）

加入：
```python
if data.get("amount") is not None and data["amount"] < 0:
    raise ValidationError("Milestone amount must be >= 0", "amount")
```

---

### Step 5-3：狀態轉換錯誤改用 `StateConflictError(409)`

**問題**：`project_service.py` 的 `update_status` 使用 `HTTPException(400)`，不符合 API 錯誤規範（應為 409）。

**修改檔案與步驟**：

**`app/services/project_service.py:228-231`**

```python
# 原本
raise HTTPException(status_code=400, detail=f"Invalid transition ...")
# 改為
from core.errors import StateConflictError
raise StateConflictError(f"Invalid transition from {current} to {new_status}")
```

---

### Step 5-4：修復 Audit `verify_integrity` 的 KeyError

**問題**：`verify_integrity` 存取 `log["curr_hash"]` 和 `log["details"]`，但無論 DB 或 in-memory 模式，key 都是 `payload_hash` 和 `payload`。必定 KeyError。

**修改檔案與步驟**：

**`app/services/audit.py:212-213`**

```python
# 原本
stored_hash = log["curr_hash"]
calculated_hash = _compute_hash(log["details"])
# 改為
stored_hash = log["payload_hash"]
calculated_hash = _compute_hash(log["payload"])
```

---

### Step 5-5：統一 Auth Identity 格式

**問題**：`api/v1/deps.py` 的 `get_current_user` 回傳 dict（含 Supabase UUID）；`core/auth.py` 的 `get_current_user` 回傳 AuthContext（含 Clerk sub）。同一使用者在不同端點有不同 ID 格式。

**修改檔案與步驟**：

**`app/api/v1/escrow.py`**
- 改為 `from api.v1.deps import get_current_user`（而非 `from core.auth import get_current_user`）
- 確保使用 `current_user["id"]`（Supabase UUID），與 milestone/contract 路由一致

同理檢查所有 bai0821 的 route 檔案（`contracts.py`, `milestones.py`, `files.py`, `specs.py`, `intake.py`），統一使用同一個 `get_current_user`。

---

### Step 5-6：Escrow 金額截斷改為四捨五入

**問題**：`int(amount)` 將 4999.99 截斷為 4999，應用 `round()` 而非 `int()`。

**修改檔案與步驟**：

**`app/services/escrow.py:45`**

```python
# 原本
int_amount = int(amount)
# 改為
int_amount = round(amount)
```

---

## 階段 6：修復測試與 Service 欄位名稱不匹配

> 目標：讓現有 81 個測試全部通過。

### Step 6-1：Contract 測試欄位名修正

**問題**：測試使用的 key name 與 service 回傳的不一致。

**修改檔案與步驟**：

**`tests/test_batch3_contract_audit_deliverable.py`**

| 行號(約) | 原本 | 改為 |
|---------|------|------|
| ~109 | `result["content_hash"]` | `result["final_doc_hash"]` |
| ~110 | `"terms" in result` | `"content_md" in result` |
| ~119 | `result["terms"]["scope"]` | `json.loads(result["content_md"])["scope"]` |
| ~138 | `c["status"] == "pending"` | `c["status"] == "pending_signature"` |
| ~138-139 | `c["client_signed_at"]` | 改為從 signatures 列表檢查（`_signatures[contract_id]`） |
| ~144 | `c["freelancer_signed_at"]` | 同上 |

---

### Step 6-2：Milestone 測試狀態值修正

**問題**：測試期望的狀態值與 service 實際寫入 DB 的不一致。

**修改檔案與步驟**：

**`tests/test_batch2_milestone_escrow.py`**

| 行號(約) | 原本 | 改為 |
|---------|------|------|
| ~212 | `approved["status"] == "approved"` | `== "accepted"` |
| ~225 | `revised["status"] == "funded"` | `== "revision_requested"` |
| ~240 | `disputed["status"] == "dispute"` | `== "disputed"` |

---

### Step 6-3：File 測試 key 名修正

**問題**：測試期望 `file_name` 但 service 回傳 `filename`。

**修改檔案與步驟**：

**`tests/test_batch4_newebpay_file.py`**

| 行號(約) | 原本 | 改為 |
|---------|------|------|
| ~176 | `result["file_name"]` | `result["filename"]` |

---

### Step 6-4：In-memory 模式下加入重複合約檢查

**問題**：重複合約檢查只在 `if _db():` 區塊內，in-memory/test 模式完全跳過。`test_no_duplicate_active_contract` 測試會失敗。

**修改檔案與步驟**：

**`app/services/contract.py:62-66`**

把 duplicate check 移到 `if _db()` 外面：
```python
# 不論 DB 或 in-memory，都檢查重複
if _db():
    existing = supabase.table("contracts").select("id") \
        .eq("project_id", project_id).eq("status", "active").execute()
    if existing.data:
        raise StateConflictError("An active contract already exists")
else:
    for c in _contracts.values():
        if c["project_id"] == project_id and c["status"] == "active":
            raise StateConflictError("An active contract already exists")
```

---

### Step 6-5：Smoke test 改為 pytest 相容

**問題**：`smoke_payment_flow.py` 只有 `if __name__ == "__main__"`，pytest 收集不到任何測試。且內部多處欄位名與 service 不一致。

**修改檔案與步驟**：

**`tests/smoke_payment_flow.py`**

1. 將 `async def main()` 改為 `@pytest.mark.asyncio async def test_smoke_payment_flow()`
2. 修正欄位名稱：
   - `content_hash` → `final_doc_hash`
   - `context` → `attachable_type`
   - `related_id` → `attachable_id`
3. 修正狀態值斷言：
   - `"approved"` → `"accepted"`

---

## 階段 7：補充缺失的業務規則

> 目標：補齊業務完整性檢查（優先度較低，非 blocker）。

### Step 7-1：里程碑金額總和驗證

**問題**：建立/修改里程碑時，不檢查所有里程碑金額之和是否超過 `project.total_amount`。

**修改檔案與步驟**：

**`app/services/milestone.py`**（`create` 和 `update` 方法）

建立/修改里程碑時，查詢該專案所有 milestones 的 amount 總和，驗證不超過 `project.total_amount`：
```python
all_milestones = await list_by_project(project_id)
total = sum(m["amount"] for m in all_milestones) + new_amount
if project.get("total_amount") and total > project["total_amount"]:
    raise BusinessRuleError("budget_exceeded", "里程碑金額總和超過專案預算")
```

---

### Step 7-2：結案後阻擋里程碑操作

**問題**：里程碑操作只檢查自身狀態，不檢查專案是否已 completed/cancelled。已結案的專案仍可操作里程碑。

**修改檔案與步驟**：

**`app/services/milestone.py`**

在 `fund_milestone`, `submit_delivery`, `approve_milestone` 等方法的 project 查詢後加入：
```python
if project.get("status") in ("completed", "cancelled"):
    raise StateConflictError("Cannot operate on milestones of a completed/cancelled project")
```

---

### Step 7-3：建立里程碑前檢查合約狀態

**問題**：可以在沒有合約的情況下建立里程碑。

**修改檔案與步驟**：

**`app/services/milestone.py`**（`create` 方法）

加入檢查：
```python
from services import contract
active_contract = await contract.get_by_project(project_id)
if not active_contract or active_contract.get("status") != "active":
    raise BusinessRuleError("contract_required", "合約必須簽署完成才能建立里程碑")
```

---

### Step 7-4：清理未使用的程式碼

**問題**：存在多個未使用的 class/method，造成混淆。

**修改檔案與步驟**：

1. **`app/schemas/project.py`**
   - 刪除未使用的 `BidCreateRequest` (lines 86-91)（與 `QuoteCreateRequest` 重複且型別不同：`int` vs `float`）

2. **`app/services/project_service.py`**
   - 刪除未使用的 `shortlist_quote()` 方法 (lines 255-274)

3. **`app/services/project.py`**
   - 刪除整個檔案（in-memory legacy 版本，未被任何 route 使用）

---

## 執行順序總覽

```
階段 0 (基礎設施)  ──→  階段 1 (架構清理)  ──→  階段 2 (安全修復)
                                                     │
                                                     ▼
                          階段 3 (核心邏輯修復) ←───── ┘
                               │
                               ▼
                          階段 4 (Checklist 修復)
                               │
                               ▼
                          階段 5 (驗證/錯誤處理)
                               │
                               ▼
                          階段 6 (測試修正)
                               │
                               ▼
                          階段 7 (補充業務規則)
```

### 統計

| 階段 | 步驟數 | 影響檔案數 | 風險等級 | 說明 |
|------|--------|-----------|---------|------|
| 0 | 2 | 3 | 低 | 只改 import 與統一字典 |
| 1 | 4 | 5 | 中 | 刪除/合併 service，消除重複路由 |
| 2 | 5 | 5 | 低 | 純新增授權檢查 |
| 3 | 7 | 4 | 高 | 改核心業務流程（投標/驗收/撥款） |
| 4 | 3 | 2 | 中 | 需加 DB migration |
| 5 | 6 | 5 | 低 | 修正小問題 |
| 6 | 5 | 4 | 低 | 修正測試斷言 |
| 7 | 4 | 3 | 低 | 新增業務規則 |
| **Total** | **36** | **~15** | | |

### 問題嚴重度分佈

| 嚴重度 | 數量 | 涵蓋的 Step |
|--------|------|------------|
| CRITICAL | 8 | 0-1, 0-2, 1-1, 1-3, 2-3, 2-4, 3-1, 3-7 |
| HIGH | 14 | 1-2, 1-4, 2-1, 2-2, 2-5, 3-2, 3-3, 3-4, 3-5, 3-6, 4-1, 4-2, 4-3, 5-4 |
| MEDIUM | 9 | 5-1, 5-2, 5-3, 5-5, 5-6, 7-1, 7-2, 7-3, 7-4 |
| 測試失敗 | 15/81 | 6-1, 6-2, 6-3, 6-4, 6-5 |
