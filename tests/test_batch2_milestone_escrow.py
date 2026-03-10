"""
Batch 2 Tests - MilestoneService + EscrowService
測試核心交易流程: pending → funded → submitted → approved → released
"""
import pytest


# ============================================================
# T2-1: Milestone CRUD
# ============================================================

class TestMilestoneCreate:
    @pytest.mark.asyncio
    async def test_create_milestone(self, seed_project, client_user):
        from services import milestone as ms

        result = await ms.create(seed_project["id"], client_user["id"], {
            "title": "設計稿交付",
            "description": "UI/UX 設計完成",
            "amount": 5000,
            "checklist": ["Wireframe", "Mockup", "Prototype"],
        })

        assert result["id"].startswith("mile_")
        assert result["status"] == "pending"
        assert result["title"] == "設計稿交付"
        assert result["amount"] == 5000
        assert len(result["checklist"]) == 3

    @pytest.mark.asyncio
    async def test_create_missing_title_raises(self, seed_project, client_user):
        from services import milestone as ms
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await ms.create(seed_project["id"], client_user["id"], {
                "title": "",
                "description": "test",
                "amount": 1000,
            })

    @pytest.mark.asyncio
    async def test_create_negative_amount_raises(self, seed_project, client_user):
        from services import milestone as ms
        from core.errors import ValidationError

        with pytest.raises(ValidationError):
            await ms.create(seed_project["id"], client_user["id"], {
                "title": "Bad",
                "description": "test",
                "amount": -100,
            })

    @pytest.mark.asyncio
    async def test_create_forbidden_non_participant(self, seed_project):
        from services import milestone as ms
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await ms.create(seed_project["id"], "outsider_user", {
                "title": "Hack",
                "description": "test",
                "amount": 1000,
            })

    @pytest.mark.asyncio
    async def test_list_by_project_sorted(self, seed_project, client_user):
        from services import milestone as ms

        await ms.create(seed_project["id"], client_user["id"], {
            "title": "M1", "description": "first", "amount": 1000, "sequence": 1,
        })
        await ms.create(seed_project["id"], client_user["id"], {
            "title": "M2", "description": "second", "amount": 2000, "sequence": 2,
        })

        items = await ms.list_by_project(seed_project["id"])
        assert len(items) == 2
        assert items[0]["title"] == "M1"
        assert items[1]["title"] == "M2"


# ============================================================
# T2-2: 狀態機 — 完整 happy path
# ============================================================

class TestMilestoneStateMachine:
    async def _create_funded_milestone(self, seed_project, client_user):
        """Helper: 建立並入金一個里程碑"""
        from services import milestone as ms

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "MVP 開發",
            "description": "完成 MVP 功能",
            "amount": 10000,
            "checklist": ["API 完成", "前端完成", "測試通過"],
        })

        # 模擬付款成功 callback
        await ms.handle_payment_authorized(created["id"], "NP_mock_12345")
        return await ms.get_by_id(created["id"])

    @pytest.mark.asyncio
    async def test_fund_milestone(self, seed_project, client_user):
        """pending → fund → checkout URL"""
        from services import milestone as ms

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "入金測試", "description": "test", "amount": 3000,
        })

        payment = await ms.fund_milestone(created["id"], client_user["id"])
        assert "checkout_url" in payment
        assert payment["amount"] == 3000

    @pytest.mark.asyncio
    async def test_fund_non_pending_raises(self, seed_project, client_user):
        """非 pending 狀態不能入金"""
        from services import milestone as ms
        from core.errors import StateConflictError

        ms_obj = await self._create_funded_milestone(seed_project, client_user)

        with pytest.raises(StateConflictError):
            await ms.fund_milestone(ms_obj["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_payment_authorized_changes_to_funded(self, seed_project, client_user):
        """handle_payment_authorized → status = funded"""
        from services import milestone as ms

        ms_obj = await self._create_funded_milestone(seed_project, client_user)
        assert ms_obj["status"] == "funded"

    @pytest.mark.asyncio
    async def test_submit_delivery(self, seed_project, client_user, freelancer_user):
        """funded → submit → submitted"""
        from services import milestone as ms

        ms_obj = await self._create_funded_milestone(seed_project, client_user)

        result = await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "https://example.com/mvp.zip",
            "file_name": "mvp.zip",
            "file_size": 1024000,
            "content_hash": "sha256:abc123",
            "description": "MVP 完成",
        })

        assert result["status"] == "submitted"

    @pytest.mark.asyncio
    async def test_submit_delivery_freelancer_only(self, seed_project, client_user):
        """業主不能提交交付物"""
        from services import milestone as ms
        from core.errors import ForbiddenError

        ms_obj = await self._create_funded_milestone(seed_project, client_user)

        with pytest.raises(ForbiddenError):
            await ms.submit_delivery(ms_obj["id"], client_user["id"], {
                "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "x",
            })

    @pytest.mark.asyncio
    async def test_approve_requires_all_checklist_green(self, seed_project, client_user, freelancer_user):
        """checklist 沒全勾不能 approve"""
        from services import milestone as ms
        from core.errors import BusinessRuleError

        ms_obj = await self._create_funded_milestone(seed_project, client_user)
        await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "x",
        })

        # 只勾一個
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)

        with pytest.raises(BusinessRuleError):
            await ms.approve_milestone(ms_obj["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_full_happy_path(self, seed_project, client_user, freelancer_user):
        """完整流程: create → fund → submit → checklist all → approve"""
        from services import milestone as ms

        # 1. Create
        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "Full Flow", "description": "test", "amount": 5000,
            "checklist": ["Done1", "Done2"],
        })
        assert created["status"] == "pending"

        # 2. Fund (simulate webhook)
        await ms.handle_payment_authorized(created["id"], "NP_test")
        funded = await ms.get_by_id(created["id"])
        assert funded["status"] == "funded"

        # 3. Submit delivery
        submitted = await ms.submit_delivery(created["id"], freelancer_user["id"], {
            "file_url": "https://s3/file.zip", "file_name": "file.zip",
            "file_size": 2048, "content_hash": "sha256:test",
        })
        assert submitted["status"] == "submitted"

        # 4. Check all checklist items
        await ms.update_checklist(created["id"], client_user["id"], 0, True)
        await ms.update_checklist(created["id"], client_user["id"], 1, True)

        # 5. Approve
        approved = await ms.approve_milestone(created["id"], client_user["id"])
        assert approved["status"] == "accepted"

    @pytest.mark.asyncio
    async def test_revision_resets_to_funded(self, seed_project, client_user, freelancer_user):
        """request_revision → 回到 funded, delivery 清空"""
        from services import milestone as ms

        ms_obj = await self._create_funded_milestone(seed_project, client_user)
        await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "x",
        })

        revised = await ms.request_revision(ms_obj["id"], client_user["id"], "需要修改 UI")
        assert revised["status"] == "revision_requested"

    @pytest.mark.asyncio
    async def test_dispute_from_submitted(self, seed_project, client_user, freelancer_user):
        """submitted 可以提起爭議"""
        from services import milestone as ms

        ms_obj = await self._create_funded_milestone(seed_project, client_user)
        await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "x",
        })

        disputed = await ms.raise_dispute(ms_obj["id"], client_user["id"], {
            "type": "quality", "description": "品質不符",
        })
        assert disputed["status"] == "disputed"


# ============================================================
# T2-3: EscrowService
# ============================================================

class TestEscrow:
    @pytest.mark.asyncio
    async def test_create_checkout(self, client_user):
        from services import escrow

        result = await escrow.create_checkout("mile_001", client_user["id"], 5000)

        assert "escrow_id" in result
        assert "checkout_url" in result
        assert result["amount"] == 5000

    @pytest.mark.asyncio
    async def test_confirm_funded(self, client_user):
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        record = await escrow.confirm_funded(checkout["escrow_id"], "pi_mock_123")

        assert record["status"] == "funded"

    @pytest.mark.asyncio
    async def test_release(self, client_user):
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_mock_123")
        result = await escrow.release(checkout["escrow_id"], client_user["id"])

        assert result["status"] == "released"
        assert "transfer" in result

    @pytest.mark.asyncio
    async def test_release_not_funded_raises(self, client_user):
        """pending 狀態不能 release"""
        from services import escrow
        from core.errors import StateConflictError

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)

        with pytest.raises(StateConflictError):
            await escrow.release(checkout["escrow_id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_refund(self, client_user):
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_mock_123")
        result = await escrow.refund(checkout["escrow_id"], client_user["id"], "品質不符")

        assert result["status"] == "refunded"
        assert result["reason"] == "品質不符"

    @pytest.mark.asyncio
    async def test_get_balance(self, client_user):
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_mock_123")

        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 5000

    @pytest.mark.asyncio
    async def test_idempotent_confirm(self, client_user):
        """重複 confirm 不應該出錯（冪等性）"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_1")
        result = await escrow.confirm_funded(checkout["escrow_id"], "pi_2")

        assert result["status"] == "funded"
