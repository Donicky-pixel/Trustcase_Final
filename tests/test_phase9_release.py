"""
Phase 9 Tests - 撥款 (Release)
測試 Escrow 釋放、金額正確性、餘額更新
"""
import pytest


# ============================================================
# P9: Happy Path
# ============================================================

class TestEscrowRelease:
    @pytest.mark.asyncio
    async def test_release_funded_escrow(self, client_user):
        """P9-01: 釋放款項"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 10000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        result = await escrow.release(checkout["escrow_id"], client_user["id"])

        assert result["status"] == "released"
        assert "transfer" in result
        assert result["transfer"]["transfer_id"] is not None

    @pytest.mark.asyncio
    async def test_release_payout_amount(self, client_user):
        """P9-02: 撥款金額正確 (扣 5% 手續費)"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 10000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        result = await escrow.release(checkout["escrow_id"], client_user["id"])

        assert result["transfer"]["amount"] == 9500  # 10000 - 5%

    @pytest.mark.asyncio
    async def test_balance_after_release(self, client_user):
        """P9-03: 餘額更新 — release 後 balance 減少"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 10000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        # Release
        await escrow.release(checkout["escrow_id"], client_user["id"])

        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 0  # funded 已 release
        assert balance["total_released"] == 10000


# ============================================================
# P9: Error Cases
# ============================================================

class TestEscrowReleaseErrors:
    @pytest.mark.asyncio
    async def test_release_pending_raises(self, client_user):
        """P9-E01: 釋放 pending escrow"""
        from services import escrow
        from core.errors import StateConflictError

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)

        with pytest.raises(StateConflictError):
            await escrow.release(checkout["escrow_id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_release_already_released_raises(self, client_user):
        """P9-E02: 重複釋放"""
        from services import escrow
        from core.errors import StateConflictError

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")
        await escrow.release(checkout["escrow_id"], client_user["id"])

        with pytest.raises(StateConflictError):
            await escrow.release(checkout["escrow_id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_release_refunded_raises(self, client_user):
        """P9-E03: 釋放 refunded escrow"""
        from services import escrow
        from core.errors import StateConflictError

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")
        await escrow.refund(checkout["escrow_id"], client_user["id"], "退款")

        with pytest.raises(StateConflictError):
            await escrow.release(checkout["escrow_id"], client_user["id"])
