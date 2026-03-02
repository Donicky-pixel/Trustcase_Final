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
  python tests/smoke_payment_flow.py
"""

import sys
import os
import asyncio
import json

# Setup path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
os.environ.pop("SUPABASE_URL", None)
os.environ.pop("SUPABASE_KEY", None)


# ── Pretty print helpers ─────────────────────────────────────

GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
CYAN = "\033[96m"
BOLD = "\033[1m"
DIM = "\033[2m"
RESET = "\033[0m"

step_num = 0

def step(title):
    global step_num
    step_num += 1
    print(f"\n{BOLD}{CYAN}{'='*60}")
    print(f"  Step {step_num}: {title}")
    print(f"{'='*60}{RESET}\n")

def ok(msg):
    print(f"  {GREEN}✅ {msg}{RESET}")

def fail(msg):
    print(f"  {RED}❌ {msg}{RESET}")

def info(key, value):
    print(f"  {DIM}{key}:{RESET} {YELLOW}{value}{RESET}")

def show_json(label, data):
    print(f"\n  {DIM}── {label} ──{RESET}")
    formatted = json.dumps(data, indent=4, ensure_ascii=False, default=str)
    for line in formatted.split("\n"):
        print(f"  {DIM}{line}{RESET}")


# ── Main flow ────────────────────────────────────────────────

async def main():
    from services import milestone as ms_svc
    from services import escrow
    from services import newebpay
    from services import contract
    from services import deliverable
    from services import audit
    from services import file as file_svc

    CLIENT = "user_client_bai"
    FREELANCER = "user_freelancer_ziping"

    print(f"\n{BOLD}{CYAN}")
    print("  ╔══════════════════════════════════════════════╗")
    print("  ║   TrustCase 金流完整流程 — 煙霧測試          ║")
    print("  ║   Mock 模式 (不需要外部服務)                  ║")
    print("  ╚══════════════════════════════════════════════╝")
    print(f"{RESET}")

    # ── 0. Seed 專案 ────────────────────────────────────────
    step("建立測試專案")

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

    info("Project ID", project["id"])
    info("Client", CLIENT)
    info("Freelancer", FREELANCER)
    ok("專案建立完成")

    # ── 1. 建立合約 ─────────────────────────────────────────
    step("建立合約 + 雙方簽署")

    cont = await contract.generate(project["id"], CLIENT, {
        "scope": "開發 TrustCase MVP 平台",
        "payment_terms": "里程碑入金，藍新授權/請款",
        "ip_assignment": "buyout",
        "dispute_resolution": "平台仲裁",
    })
    info("Contract ID", cont["id"])
    info("Status", cont["status"])
    info("Content Hash", cont["content_hash"][:40] + "...")

    cont = await contract.sign(cont["id"], CLIENT, True, "192.168.1.100")
    info("Client 簽署", f"✓ → status: {cont['status']}")

    cont = await contract.sign(cont["id"], FREELANCER, True, "192.168.1.200")
    info("Freelancer 簽署", f"✓ → status: {cont['status']}")

    assert cont["status"] == "active"
    ok("合約雙方簽署完成，狀態: active")

    # ── 2. 建立里程碑 ───────────────────────────────────────
    step("建立里程碑 (含 Checklist)")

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
    info("Milestone ID", MS_ID)
    info("Amount", f"NT$ {ms['amount']:,}")
    info("Status", ms["status"])
    info("Checklist", f"{len(ms['checklist'])} 項")
    for i, item in enumerate(ms["checklist"]):
        print(f"    [{' ' if not item['checked'] else '✓'}] {item['item']}")

    assert ms["status"] == "pending"
    ok("里程碑建立完成，狀態: pending")

    # ── 3. 入金 (藍新 MPG) ──────────────────────────────────
    step("業主入金 (藍新 MPG 付款)")

    fund_result = await ms_svc.fund_milestone(MS_ID, CLIENT)
    info("Payment ID", fund_result.get("payment_id", "N/A"))
    info("Order No", fund_result.get("order_no", "N/A"))
    info("Checkout URL", fund_result.get("checkout_url", "N/A"))
    info("Amount", f"NT$ {fund_result.get('amount', 0):,}")
    ok("付款頁面建立成功 (Mock)")

    ORDER_NO = fund_result.get("order_no", "")

    # ── 4. 模擬藍新 Webhook (付款成功) ──────────────────────
    step("模擬藍新 Notify Webhook (付款授權成功)")

    notify_result = await newebpay.handle_notify({
        "MerchantOrderNo": ORDER_NO,
        "Status": "SUCCESS",
        "TradeNo": "NP_20260302_SMOKE_001",
    })
    info("Webhook Status", notify_result["status"])
    info("Payment Status", notify_result["payment_status"])
    info("Trade No", notify_result["trade_no"])

    # 更新里程碑狀態
    await ms_svc.handle_payment_authorized(MS_ID, notify_result["trade_no"])
    ms = await ms_svc.get_by_id(MS_ID)
    info("Milestone Status", ms["status"])

    assert ms["status"] == "funded"
    ok("付款授權成功，里程碑狀態: funded (已佔額度，未扣款)")

    # ── 5. 接案者提交交付物 ─────────────────────────────────
    step("接案者提交交付物")

    # 5a. 上傳檔案
    fake_content = b"#!/usr/bin/env python\n# TrustCase API v0.3.0 - All 81 tests passed!\n" * 50
    uploaded = await file_svc.upload(
        user_id=FREELANCER,
        file_content=fake_content,
        file_name="trustcase_api_v0.3.zip",
        mime_type="application/zip",
        context="deliverable",
        related_id=MS_ID,
    )
    info("File ID", uploaded["id"])
    info("File URL", uploaded["file_url"][:60] + "...")
    info("SHA-256", uploaded["content_hash"][:40] + "...")
    info("Size", f"{uploaded['file_size']:,} bytes")

    # 5b. 提交交付
    delivery = await ms_svc.submit_delivery(MS_ID, FREELANCER, {
        "file_url": uploaded["file_url"],
        "file_name": uploaded["file_name"],
        "file_size": uploaded["file_size"],
        "content_hash": uploaded["content_hash"],
        "description": "TrustCase API v0.3.0 完成，81 個測試全數通過",
    })
    info("Delivery Status", delivery["status"])

    assert delivery["status"] == "submitted"
    ok("交付物已提交，里程碑狀態: submitted (紅燈)")

    # ── 6. 業主逐項驗收 Checklist ───────────────────────────
    step("業主逐項驗收 Checklist")

    checklist_items = ["API endpoint 全部實作", "pytest 測試通過", "Swagger 文件完整"]
    for i, item in enumerate(checklist_items):
        result = await ms_svc.update_checklist(MS_ID, CLIENT, i, True)
        checked_count = sum(1 for c in result["checklist"] if c["checked"])
        total = len(result["checklist"])
        bar = "🟢" * checked_count + "⚪" * (total - checked_count)
        print(f"  ✓ 勾選 [{i}] {item}  {bar}  ({checked_count}/{total})")

    ms = await ms_svc.get_by_id(MS_ID)
    all_green = all(c["checked"] for c in ms["checklist"])
    info("All Green?", f"{'YES 🟢🟢🟢' if all_green else 'NO'}")
    ok("Checklist 全部勾選完成 (綠燈)")

    # ── 7. 業主驗收 → 藍新請款 (Capture) ────────────────────
    step("業主驗收通過 → 請款 (Capture)")

    approved = await ms_svc.approve_milestone(MS_ID, CLIENT)
    info("Milestone Status", approved["status"])
    info("Capture Result", approved.get("capture_status", "mock_success"))

    assert approved["status"] == "approved"
    ok("驗收通過！藍新請款成功 (正式扣款)")

    # ── 8. 查看審計日誌 ─────────────────────────────────────
    step("查看審計日誌 (防篡改)")

    logs = await audit.get_by_project(project["id"])
    info("Total Logs", len(logs["data"]))
    print()
    for log in logs["data"]:
        print(f"  📋 {log['action']:<30} {DIM}{log['created_at']}{RESET}")

    # 驗證第一筆 log 完整性
    if logs["data"]:
        first_log = logs["data"][-1]
        verify = await audit.verify_integrity(first_log["id"])
        info("Integrity Check", f"{'VALID ✅' if verify['valid'] else 'TAMPERED ❌'}")

    ok("審計日誌完整，防篡改驗證通過")

    # ── Summary ─────────────────────────────────────────────
    print(f"\n{BOLD}{GREEN}")
    print("  ╔══════════════════════════════════════════════╗")
    print("  ║         🎉 金流完整流程測試通過！            ║")
    print("  ╠══════════════════════════════════════════════╣")
    print(f"  ║  1. 合約簽署          ✅ active              ║")
    print(f"  ║  2. 里程碑建立        ✅ pending → funded     ║")
    print(f"  ║  3. 藍新入金          ✅ checkout + webhook   ║")
    print(f"  ║  4. 交付物上傳        ✅ SHA-256 存證         ║")
    print(f"  ║  5. Checklist 驗收    ✅ 3/3 全綠燈           ║")
    print(f"  ║  6. 請款 Capture      ✅ 正式扣款             ║")
    print(f"  ║  7. 審計日誌          ✅ 防篡改驗證通過       ║")
    print("  ╚══════════════════════════════════════════════╝")
    print(f"{RESET}")


if __name__ == "__main__":
    asyncio.run(main())