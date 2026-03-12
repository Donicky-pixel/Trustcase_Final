
直接呼叫 service 層，不需要 Supabase / Clerk / 藍新帳號
模擬完整金流生命週期:

  建立專案 → 建立里程碑 → 入金 → 模擬付款成功
  → 提交交付 → 勾 checklist → 驗收請款
  → 查餘額 → 退款

用法:
  cd trustcase
  pytest tests/smoke_payment_flow.py -v
"""

import sys
import os
import json
import pytest

# Setup path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
os.environ.pop("SUPABASE_URL", None)
os.environ.pop("SUPABASE_KEY", None)


@pytest.mark.asyncio
async def test_smoke_payment_flow():
    from services import milestone as ms_svc
    from services import escrow
    from services import newebpay
    from services import contract
    from services import deliverable
    from services import audit
    from services import file as file_svc

    CLIENT = "user_client_bai"
    FREELANCER = "user_freelancer_ziping"

    # ── 0. Seed 專案 ────────────────────────────────────────
    project = {
        "id": "proj_smoke_001",
        "title": "TrustCase MVP",
        "client_id": CLIENT,
        "freelancer_id": FREELANCER,
        "status": "in_progress",
        "contract_status": "active",
    }
    ms_svc._seed_project(project)
    contract._seed_project(project)

    # ── 1. 建立合約 + 雙方簽署 ──────────────────────────────
    cont = await contract.generate(project["id"], CLIENT, {
        "scope": "開發 TrustCase MVP 平台",
        "payment_terms": "里程碑入金，藍新授權/請款",
        "ip_assignment": "buyout",
        "dispute_resolution": "平台仲裁",
    })
    assert cont["status"] == "draft"
    assert cont["final_doc_hash"].startswith("sha256:")

    cont = await contract.sign(cont["id"], CLIENT, True, "192.168.1.100")
    assert cont["status"] == "pending_signature"

    cont = await contract.sign(cont["id"], FREELANCER, True, "192.168.1.200")
    assert cont["status"] == "active"

    # ── 2. 建立里程碑 (含 Checklist) ─────────────────────────
    ms = await ms_svc.create(project["id"], CLIENT, {
        "title": "Phase 1 — 後端 API 開發",
        "description": "完成所有 REST API endpoint + 單元測試",
        "amount": 30000,
        "checklist": [
            "API endpoint 全部實作",
            "pytest 測試通過",
            "Swagger 文件完整",
        ],
    })
    MS_ID = ms["id"]
    assert ms["status"] == "pending"
    assert len(ms["checklist"]) == 3

    # ── 3. 入金 (藍新 MPG) ──────────────────────────────────
    fund_result = await ms_svc.fund_milestone(MS_ID, CLIENT)
    assert "payment_id" in fund_result
    ORDER_NO = fund_result.get("order_no", "")

    # ── 4. 模擬藍新 Webhook (付款成功) ──────────────────────
    notify_result = await newebpay.handle_notify({
        "MerchantOrderNo": ORDER_NO,
        "Status": "SUCCESS",
        "TradeNo": "NP_20260302_SMOKE_001",
    })
    assert notify_result["payment_status"] == "authorized"

    await ms_svc.handle_payment_authorized(MS_ID, notify_result["trade_no"])
    ms = await ms_svc.get_by_id(MS_ID)
    assert ms["status"] == "funded"

    # ── 5. 接案者提交交付物 ─────────────────────────────────
    fake_content = b"#!/usr/bin/env python\n# TrustCase API v0.3.0 - All 81 tests passed!\n" * 50
    uploaded = await file_svc.upload(
        user_id=FREELANCER,
        file_content=fake_content,
        file_name="trustcase_api_v0.3.zip",
        mime_type="application/zip",
        attachable_type="deliverable",
        attachable_id=MS_ID,
    )
    assert "id" in uploaded
    assert uploaded["sha256"]

    delivery = await ms_svc.submit_delivery(MS_ID, FREELANCER, {
        "file_url": uploaded["file_url"],
        "file_name": uploaded["filename"],
        "file_size": uploaded["file_size"],
        "content_hash": uploaded["sha256"],
        "description": "TrustCase API v0.3.0 完成，81 個測試全數通過",
    })
    assert delivery["status"] == "submitted"

    # ── 6. 業主逐項驗收 Checklist ───────────────────────────
    for i in range(3):
        await ms_svc.update_checklist(MS_ID, CLIENT, i, True)

    ms = await ms_svc.get_by_id(MS_ID)
    assert all(c["checked"] for c in ms["checklist"])

    # ── 7. 業主驗收 → 藍新請款 (Capture) ────────────────────
    approved = await ms_svc.approve_milestone(MS_ID, CLIENT)
    assert approved["status"] == "accepted"

    # ── 8. 查看審計日誌 (防篡改) ─────────────────────────────
    logs = await audit.get_by_project(project["id"])
    assert len(logs["data"]) > 0

    if logs["data"]:
        first_log = logs["data"][-1]
        verify = await audit.verify_integrity(first_log["id"])
        assert verify["valid"] is True
=======
"""
TrustCase 金流完整流程 — 實機煙霧測試
=====================================

直接呼叫 service 層，不需要 Supabase / Clerk / 藍新帳號
模擬完整金流生命週期:

  建立專案 → 建立里程碑 → 入金 → 模擬付款成功
  → 提交交付 → 勾 checklist → 驗收請款
  → 查餘額 → 退款

用法:
  cd trustcase
  pytest tests/smoke_payment_flow.py -v
"""

import sys
import os
import json
import pytest

# Setup path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
os.environ.pop("SUPABASE_URL", None)
os.environ.pop("SUPABASE_KEY", None)


@pytest.mark.asyncio
async def test_smoke_payment_flow():
    from services import milestone as ms_svc
    from services import escrow
    from services import newebpay
    from services import contract
    from services import deliverable
    from services import audit
    from services import file as file_svc

    CLIENT = "user_client_bai"
    FREELANCER = "user_freelancer_ziping"

    # ── 0. Seed 專案 ────────────────────────────────────────
    project = {
        "id": "proj_smoke_001",
        "title": "TrustCase MVP",
        "client_id": CLIENT,
        "freelancer_id": FREELANCER,
        "status": "in_progress",
        "contract_status": "active",
    }
    ms_svc._seed_project(project)
    contract._seed_project(project)

    # ── 1. 建立合約 + 雙方簽署 ──────────────────────────────
    cont = await contract.generate(project["id"], CLIENT, {
        "scope": "開發 TrustCase MVP 平台",
        "payment_terms": "里程碑入金，藍新授權/請款",
        "ip_assignment": "buyout",
        "dispute_resolution": "平台仲裁",
    })
    assert cont["status"] == "draft"
    assert cont["final_doc_hash"].startswith("sha256:")

    cont = await contract.sign(cont["id"], CLIENT, True, "192.168.1.100")
    assert cont["status"] == "pending_signature"

    cont = await contract.sign(cont["id"], FREELANCER, True, "192.168.1.200")
    assert cont["status"] == "active"

    # ── 2. 建立里程碑 (含 Checklist) ─────────────────────────
    ms = await ms_svc.create(project["id"], CLIENT, {
        "title": "Phase 1 — 後端 API 開發",
        "description": "完成所有 REST API endpoint + 單元測試",
        "amount": 30000,
        "checklist": [
            "API endpoint 全部實作",
            "pytest 測試通過",
            "Swagger 文件完整",
        ],
    })
    MS_ID = ms["id"]
    assert ms["status"] == "pending"
    assert len(ms["checklist"]) == 3

    # ── 3. 入金 (藍新 MPG) ──────────────────────────────────
    fund_result = await ms_svc.fund_milestone(MS_ID, CLIENT)
    assert "payment_id" in fund_result
    ORDER_NO = fund_result.get("order_no", "")

    # ── 4. 模擬藍新 Webhook (付款成功) ──────────────────────
    notify_result = await newebpay.handle_notify({
        "MerchantOrderNo": ORDER_NO,
        "Status": "SUCCESS",
        "TradeNo": "NP_20260302_SMOKE_001",
    })
    assert notify_result["payment_status"] == "authorized"

    await ms_svc.handle_payment_authorized(MS_ID, notify_result["trade_no"])
    ms = await ms_svc.get_by_id(MS_ID)
    assert ms["status"] == "funded"

    # ── 5. 接案者提交交付物 ─────────────────────────────────
    fake_content = b"#!/usr/bin/env python\n# TrustCase API v0.3.0 - All 81 tests passed!\n" * 50
    uploaded = await file_svc.upload(
        user_id=FREELANCER,
        file_content=fake_content,
        file_name="trustcase_api_v0.3.zip",
        mime_type="application/zip",
        attachable_type="deliverable",
        attachable_id=MS_ID,
    )
    assert "id" in uploaded
    assert uploaded["sha256"]

    delivery = await ms_svc.submit_delivery(MS_ID, FREELANCER, {
        "file_url": uploaded["file_url"],
        "file_name": uploaded["filename"],
        "file_size": uploaded["file_size"],
        "content_hash": uploaded["sha256"],
        "description": "TrustCase API v0.3.0 完成，81 個測試全數通過",
    })
    assert delivery["status"] == "submitted"

    # ── 6. 業主逐項驗收 Checklist ───────────────────────────
    for i in range(3):
        await ms_svc.update_checklist(MS_ID, CLIENT, i, True)

    ms = await ms_svc.get_by_id(MS_ID)
    assert all(c["checked"] for c in ms["checklist"])

    # ── 7. 業主驗收 → 藍新請款 (Capture) ────────────────────
    approved = await ms_svc.approve_milestone(MS_ID, CLIENT)
    assert approved["status"] == "accepted"

    # ── 8. 查看審計日誌 (防篡改) ─────────────────────────────
    logs = await audit.get_by_project(project["id"])
    assert len(logs["data"]) > 0

    if logs["data"]:
        first_log = logs["data"][-1]
        verify = await audit.verify_integrity(first_log["id"])
        assert verify["valid"] is True
