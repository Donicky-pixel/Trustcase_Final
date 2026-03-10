"""
Phase 13 Tests - 端對端異常流程
測試各種異常場景的完整流程
"""
import pytest


@pytest.fixture
def cancelled_project():
    """已取消的專案"""
    data = {
        "id": "proj_cancelled",
        "client_id": "user_client_001",
        "freelancer_id": "user_freelancer_001",
        "status": "cancelled",
    }
    from services import milestone, contract
    milestone._seed_project(data)
    contract._seed_project(data)
    return data


@pytest.fixture
def completed_project():
    """已完成的專案"""
    data = {
        "id": "proj_completed",
        "client_id": "user_client_001",
        "freelancer_id": "user_freelancer_001",
        "status": "completed",
    }
    from services import milestone, contract
    milestone._seed_project(data)
    contract._seed_project(data)
    return data


# ============================================================
# E2E-E01: 已取消專案不可操作
# ============================================================

class TestCancelledProjectRestrictions:
    @pytest.mark.asyncio
    async def test_cancelled_project_no_milestone(self, cancelled_project, client_user):
        """E2E-E01: 取消後不可建立里程碑 (因 fund 會檢查)"""
        from services import milestone as ms

        # 建立里程碑本身不檢查專案狀態（只檢查參與者）
        # 但 fund 會檢查
        created = await ms.create(cancelled_project["id"], client_user["id"], {
            "title": "Test", "description": "test", "amount": 5000,
        })

        from core.errors import StateConflictError
        with pytest.raises(StateConflictError):
            await ms.fund_milestone(created["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_cancelled_project_no_submit(self, cancelled_project, client_user, freelancer_user):
        """E2E-E01: 取消後不可提交交付物"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(cancelled_project["id"], client_user["id"], {
            "title": "Test", "description": "test", "amount": 5000,
        })
        # 手動設為 funded 來測試 submit 限制
        ms._milestones[created["id"]]["status"] = "funded"

        with pytest.raises(StateConflictError):
            await ms.submit_delivery(created["id"], freelancer_user["id"], {
                "file_url": "x", "file_name": "x", "file_size": 1,
            })


# ============================================================
# E2E-E02: 入金後爭議退款
# ============================================================

class TestDisputeRefundFlow:
    @pytest.mark.asyncio
    async def test_full_dispute_refund_flow(self, seed_project, client_user, freelancer_user):
        """
        E2E-E02: 入金 → 提交 → 爭議 → 驗證限制 → 退款
        """
        from services import milestone as ms, escrow
        from core.errors import StateConflictError

        pid = seed_project["id"]

        # 建立里程碑 + 入金
        m = await ms.create(pid, client_user["id"], {
            "title": "爭議流程", "description": "test", "amount": 10000,
            "checklist": ["功能A"],
        })
        await ms.handle_payment_authorized(m["id"], "NP_test")
        funded = await ms.get_by_id(m["id"])
        assert funded["status"] == "funded"

        # 提交交付物
        await ms.submit_delivery(m["id"], freelancer_user["id"], {
            "file_url": "x", "file_name": "x.zip", "file_size": 1,
            "content_hash": "sha256:test",
        })

        # 業主提起爭議
        disputed = await ms.raise_dispute(m["id"], client_user["id"], {
            "type": "quality_issue", "description": "品質不符",
        })
        assert disputed["status"] == "disputed"

        # 驗證: 不可 approve
        with pytest.raises(StateConflictError):
            await ms.approve_milestone(m["id"], client_user["id"])

        # 驗證: 不可 revision
        with pytest.raises(StateConflictError):
            await ms.request_revision(m["id"], client_user["id"], "修改")

        # 驗證: 不可 submit
        with pytest.raises(StateConflictError):
            await ms.submit_delivery(m["id"], freelancer_user["id"], {
                "file_url": "y", "file_name": "y.zip", "file_size": 1,
            })

        # Escrow 退款
        esc = await escrow.create_checkout("mile_dispute_esc", client_user["id"], 10000)
        await escrow.confirm_funded(esc["escrow_id"], "pi_dispute")

        refunded = await escrow.refund(esc["escrow_id"], client_user["id"], "爭議裁定")
        assert refunded["status"] == "refunded"

        # 餘額歸零
        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 0


# ============================================================
# E2E-E03: 合約完整簽署流程
# ============================================================

class TestContractSignFlow:
    @pytest.mark.asyncio
    async def test_contract_full_sign_flow(self, seed_project, client_user, freelancer_user):
        """
        E2E-E05: 合約簽署流程驗證
        draft → client sign → pending_signature → freelancer sign → active
        """
        from services import contract

        # 生成合約
        c = await contract.generate(seed_project["id"], client_user["id"])
        assert c["status"] == "draft"

        # Client 簽署
        c = await contract.sign(c["id"], client_user["id"], True)
        assert c["status"] == "pending_signature"

        # Freelancer 簽署
        c = await contract.sign(c["id"], freelancer_user["id"], True)
        assert c["status"] == "active"

        # 驗證合約查看
        viewed = await contract.get_by_id(c["id"], client_user["id"])
        assert viewed["status"] == "active"

        # 驗證不可重複生成
        from core.errors import StateConflictError
        with pytest.raises(StateConflictError):
            await contract.generate(seed_project["id"], client_user["id"])


# ============================================================
# E2E-E04: Escrow 完整生命週期
# ============================================================

class TestEscrowLifecycle:
    @pytest.mark.asyncio
    async def test_escrow_full_lifecycle(self, client_user):
        """Escrow: pending → funded → released"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_lifecycle", client_user["id"], 20000)
        assert checkout["amount"] == 20000

        # Confirm funded
        funded = await escrow.confirm_funded(checkout["escrow_id"], "pi_lifecycle")
        assert funded["status"] == "funded"

        # Check balance
        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 20000

        # Release
        released = await escrow.release(checkout["escrow_id"], client_user["id"])
        assert released["status"] == "released"
        assert released["transfer"]["amount"] == 19000  # 20000 * 0.95

        # Check balance after release
        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 0
        assert balance["total_released"] == 20000

    @pytest.mark.asyncio
    async def test_escrow_refund_lifecycle(self, client_user):
        """Escrow: pending → funded → refunded"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_refund_lc", client_user["id"], 15000)

        # Fund
        await escrow.confirm_funded(checkout["escrow_id"], "pi_refund")

        # Refund
        refunded = await escrow.refund(checkout["escrow_id"], client_user["id"], "取消")
        assert refunded["status"] == "refunded"
        assert refunded["amount"] == 15000

        # Balance should be 0 after refund
        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 0
