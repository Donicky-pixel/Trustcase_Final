"""
Phase 12 Tests - 端對端完整流程 (Happy Path)
測試從建案到結案的完整流程 (使用 in-memory service 層)

注意: ProjectService/QuoteService 直接使用 Supabase，
因此 E2E 測試在 service 層使用 seed_project + 直接呼叫 in-memory services。
"""
import pytest


@pytest.fixture
def project_data():
    return {
        "id": "proj_e2e_001",
        "client_id": "user_client_001",
        "freelancer_id": "user_freelancer_001",
        "status": "active",
        "contract_status": "active",
        "title": "電商網站開發",
        "total_amount": 80000,
        "accepted_quote_id": "quote_001",
    }


@pytest.fixture
def seed_e2e_project(project_data):
    """Seed project into all relevant services"""
    from services import milestone, contract
    milestone._seed_project(project_data)
    contract._seed_project(project_data)
    return project_data


# ============================================================
# E2E-01: 完整接案流程 (單一里程碑)
# ============================================================

class TestE2EHappyPathSingle:
    @pytest.mark.asyncio
    async def test_full_single_milestone_flow(self, seed_e2e_project, client_user, freelancer_user):
        """
        E2E-01: 完整流程
        合約 → 里程碑 → 入金 → 交付 → 驗收 → 撥款
        """
        from services import contract, milestone as ms, escrow, deliverable, file as file_svc, audit

        project = seed_e2e_project
        pid = project["id"]

        # ── Step 5: 業主生成合約 ──
        c = await contract.generate(pid, client_user["id"])
        assert c["status"] == "draft"
        assert c["final_doc_hash"].startswith("sha256:")

        # ── Step 6: 業主簽署合約 ──
        c = await contract.sign(c["id"], client_user["id"], True)
        assert c["status"] == "pending_signature"

        # ── Step 7: 接案者簽署合約 ──
        c = await contract.sign(c["id"], freelancer_user["id"], True)
        assert c["status"] == "active"

        # ── Step 8: 業主建立里程碑 ──
        ms_obj = await ms.create(pid, client_user["id"], {
            "title": "網站前端開發",
            "description": "完成 RWD 首頁及後台",
            "amount": 80000,
            "checklist": ["首頁 RWD 完成", "後台管理完成", "API 串接完成"],
        })
        assert ms_obj["status"] == "pending"
        assert ms_obj["seq"] == 1

        # ── Step 9: 業主入金 (mock → 直接 funded) ──
        payment = await ms.fund_milestone(ms_obj["id"], client_user["id"])
        assert payment["amount"] == 80000
        funded = await ms.get_by_id(ms_obj["id"])
        assert funded["status"] == "funded"

        # ── Step 10: 接案者上傳檔案 ──
        upload_result = await file_svc.upload(
            user_id=freelancer_user["id"],
            file_content=b"Complete project deliverable content",
            file_name="project_output.zip",
            mime_type="application/zip",
            attachable_type="deliverable",
        )
        assert upload_result["id"].startswith("file_")
        assert len(upload_result["sha256"]) == 64

        # ── Step 11: 接案者提交交付物 ──
        submitted = await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": upload_result["file_url"],
            "file_name": "project_output.zip",
            "file_size": upload_result["file_size"],
            "content_hash": f"sha256:{upload_result['sha256']}",
            "description": "完整交付物",
        })
        assert submitted["status"] == "submitted"

        # ── Step 12: 業主勾選全部 checklist ──
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 1, True)
        result = await ms.update_checklist(ms_obj["id"], client_user["id"], 2, True)
        assert result["status_light"] == "green"

        # ── Step 13: 業主驗收通過 ──
        approved = await ms.approve_milestone(ms_obj["id"], client_user["id"])
        assert approved["status"] == "accepted"

        # ── Step 14: 驗證 escrow 釋放 ──
        # approve_milestone 會自動 release escrow (如果存在的話)
        # 在此場景 fund_milestone mock 模式不建立 escrow，手動驗證 escrow 流程
        esc_checkout = await escrow.create_checkout("mile_manual", client_user["id"], 80000)
        await escrow.confirm_funded(esc_checkout["escrow_id"], "pi_e2e")
        released = await escrow.release(esc_checkout["escrow_id"], client_user["id"])
        assert released["status"] == "released"
        assert released["transfer"]["amount"] == 76000  # 80000 * 0.95

        # ── Step 16: 驗證審計日誌完整性 ──
        logs = await audit.get_by_project(pid)
        assert len(logs["data"]) >= 1

        # 驗證 log hash 完整性
        for log in logs["data"]:
            if log.get("id"):
                integrity = await audit.verify_integrity(log["id"])
                assert integrity["valid"] is True


# ============================================================
# E2E-02: 完整接案流程 (多里程碑)
# ============================================================

class TestE2EHappyPathMultiple:
    @pytest.mark.asyncio
    async def test_full_multi_milestone_flow(self, seed_e2e_project, client_user, freelancer_user):
        """
        E2E-02: 多里程碑流程
        3 個里程碑各自走完: 入金 → 交付 → 驗收 → 撥款
        """
        from services import milestone as ms, escrow

        project = seed_e2e_project
        pid = project["id"]

        # 建立 3 個里程碑 (30%, 30%, 40%)
        amounts = [24000, 24000, 32000]  # 總計 80000
        milestones = []
        for i, amount in enumerate(amounts):
            m = await ms.create(pid, client_user["id"], {
                "title": f"里程碑 {i+1}",
                "description": f"第 {i+1} 階段",
                "amount": amount,
                "checklist": ["功能完成", "測試通過"],
            })
            milestones.append(m)

        assert len(milestones) == 3
        assert milestones[0]["seq"] == 1
        assert milestones[1]["seq"] == 2
        assert milestones[2]["seq"] == 3

        # 每個里程碑走完整流程
        total_payout = 0
        for i, m in enumerate(milestones):
            # 入金
            await ms.fund_milestone(m["id"], client_user["id"])
            funded = await ms.get_by_id(m["id"])
            assert funded["status"] == "funded"

            # 提交交付物
            await ms.submit_delivery(m["id"], freelancer_user["id"], {
                "file_url": f"https://s3/m{i+1}.zip",
                "file_name": f"m{i+1}.zip",
                "file_size": 1024,
                "content_hash": f"sha256:hash_{i+1}",
            })

            # 全勾選 checklist
            await ms.update_checklist(m["id"], client_user["id"], 0, True)
            await ms.update_checklist(m["id"], client_user["id"], 1, True)

            # 驗收通過
            approved = await ms.approve_milestone(m["id"], client_user["id"])
            assert approved["status"] == "accepted"

        # 驗證所有里程碑都完成
        all_ms = await ms.list_by_project(pid)
        for m in all_ms:
            assert m["status"] == "accepted"

        # 驗證 escrow 釋放 (獨立驗證)
        for amount in amounts:
            esc = await escrow.create_checkout(f"mile_multi_{amount}", client_user["id"], amount)
            await escrow.confirm_funded(esc["escrow_id"], f"pi_{amount}")
            released = await escrow.release(esc["escrow_id"], client_user["id"])
            assert released["status"] == "released"
            total_payout += released["transfer"]["amount"]

        # 總撥款 = 80000 * 0.95 = 76000
        assert total_payout == 76000


# ============================================================
# E2E-03: 含修改循環的流程
# ============================================================

class TestE2ERevisionCycle:
    @pytest.mark.asyncio
    async def test_revision_cycle_flow(self, seed_e2e_project, client_user, freelancer_user):
        """
        E2E-03: 含修改循環的流程
        提交 → 修改 × 2 → 最終驗收
        """
        from services import milestone as ms

        project = seed_e2e_project
        pid = project["id"]

        # 建立里程碑
        m = await ms.create(pid, client_user["id"], {
            "title": "修改循環測試",
            "description": "測試多次修改",
            "amount": 50000,
            "checklist": ["設計完成", "功能完成"],
        })

        # 入金
        await ms.fund_milestone(m["id"], client_user["id"])

        # ── 第 1 次提交 ──
        await ms.submit_delivery(m["id"], freelancer_user["id"], {
            "file_url": "v1", "file_name": "v1.zip",
            "file_size": 1024, "content_hash": "sha256:v1",
            "description": "第一版",
        })

        # 業主要求修改
        rev1 = await ms.request_revision(m["id"], client_user["id"], "設計需調整")
        assert rev1["revision_count"] == 1
        assert rev1["status"] == "revision_requested"

        # 驗證 checklist 重置
        checklist = rev1.get("checklist", [])
        for item in checklist:
            assert item["checked"] is False

        # ── 第 2 次提交 ──
        await ms.submit_delivery(m["id"], freelancer_user["id"], {
            "file_url": "v2", "file_name": "v2.zip",
            "file_size": 2048, "content_hash": "sha256:v2",
            "description": "第二版",
        })

        # 業主再次要求修改
        rev2 = await ms.request_revision(m["id"], client_user["id"], "顏色需修改")
        assert rev2["revision_count"] == 2

        # ── 第 3 次提交 (最終版) ──
        await ms.submit_delivery(m["id"], freelancer_user["id"], {
            "file_url": "v3", "file_name": "v3.zip",
            "file_size": 3072, "content_hash": "sha256:v3",
            "description": "最終版",
        })

        # 全勾選 → 驗收通過
        await ms.update_checklist(m["id"], client_user["id"], 0, True)
        await ms.update_checklist(m["id"], client_user["id"], 1, True)

        approved = await ms.approve_milestone(m["id"], client_user["id"])
        assert approved["status"] == "accepted"

        # 驗證最終狀態
        final = await ms.get_by_id(m["id"])
        assert final["status"] == "accepted"
        assert final.get("revision_count", 0) == 2
