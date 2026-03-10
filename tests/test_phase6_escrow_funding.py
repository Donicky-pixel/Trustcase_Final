"""
Phase 6 Tests - 儲值/入金 (Escrow Funding)
測試 Escrow 建立、入金、手續費計算、餘額查詢
"""
import pytest


# ============================================================
# P6: Happy Path
# ============================================================

class TestEscrowFunding:
    @pytest.mark.asyncio
    async def test_create_checkout(self, client_user):
        """P6-01: 建立託管結帳"""
        from services import escrow

        result = await escrow.create_checkout("mile_001", client_user["id"], 10000)

        assert "escrow_id" in result
        assert "checkout_url" in result
        assert "session_id" in result
        assert result["amount"] == 10000

    @pytest.mark.asyncio
    async def test_fund_milestone_mock(self, seed_project, client_user):
        """P6-02: 入金 (Mock 模式直接 funded)"""
        from services import milestone as ms

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "入金測試", "description": "test", "amount": 10000,
        })
        payment = await ms.fund_milestone(created["id"], client_user["id"])

        assert "checkout_url" in payment
        assert payment["amount"] == 10000

        # Mock 模式下直接 funded
        funded = await ms.get_by_id(created["id"])
        assert funded["status"] == "funded"

    @pytest.mark.asyncio
    async def test_webhook_confirm_funded(self, client_user):
        """P6-03: Webhook 確認入金 → funded"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 10000)
        result = await escrow.confirm_funded(checkout["escrow_id"], "NP_trade_001")

        assert result["status"] == "funded"

    @pytest.mark.asyncio
    async def test_platform_fee_calculation(self, client_user):
        """P6-04: 平台手續費計算 (5%)"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 10000)
        record = escrow._escrow_store.get(checkout["escrow_id"])

        assert record["total_platform_fee"] == 500  # 10000 * 5%
        assert record["freelancer_payout"] == 9500   # 10000 - 500

    @pytest.mark.asyncio
    async def test_get_escrow_by_id(self, client_user):
        """P6-05: 查看託管狀態"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 5000)
        record = await escrow.get_by_id(checkout["escrow_id"])

        assert record is not None
        assert record["amount"] == 5000
        assert record["status"] == "pending"

    @pytest.mark.asyncio
    async def test_get_balance_after_fund(self, client_user):
        """P6-06: 查看我的餘額"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_001", client_user["id"], 10000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        balance = await escrow.get_balance(client_user["id"])
        assert balance["balance"] == 10000
        assert balance["total_funded"] == 10000
        assert balance["currency"] == "TWD"


# ============================================================
# P6: Error Cases
# ============================================================

class TestEscrowFundingErrors:
    @pytest.mark.asyncio
    async def test_fund_non_client_raises(self, seed_project, freelancer_user):
        """P6-E01: 非 Client 入金"""
        from services import milestone as ms
        from core.errors import ForbiddenError

        created = await ms.create(seed_project["id"], seed_project["client_id"], {
            "title": "入金測試", "description": "test", "amount": 5000,
        })

        with pytest.raises(ForbiddenError):
            await ms.fund_milestone(created["id"], freelancer_user["id"])

    @pytest.mark.asyncio
    async def test_fund_already_funded_raises(self, seed_project, client_user):
        """P6-E02: 重複入金"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "入金測試", "description": "test", "amount": 5000,
        })
        await ms.fund_milestone(created["id"], client_user["id"])

        with pytest.raises(StateConflictError):
            await ms.fund_milestone(created["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_duplicate_escrow_checkout_raises(self, client_user):
        """P6-E05: 重複建立 escrow checkout"""
        from services import escrow
        from core.errors import StateConflictError

        await escrow.create_checkout("mile_dup", client_user["id"], 5000)

        with pytest.raises(StateConflictError):
            await escrow.create_checkout("mile_dup", client_user["id"], 5000)


# ============================================================
# P6: NewebPay 加密驗證
# ============================================================

class TestNewebPayCrypto:
    @pytest.mark.asyncio
    async def test_create_payment_mock(self):
        """P6-C01: Mock 模式建立付款"""
        from services import newebpay

        result = await newebpay.create_payment(
            milestone_id="mile_test",
            amount=10000,
            description="測試付款",
        )

        assert result["status"] == "pending"
        assert result["amount"] == 10000
        assert result["order_no"] is not None  # order_no 格式依實作
        assert "checkout_url" in result

    @pytest.mark.asyncio
    async def test_pkcs7_pad_unpad(self):
        """P6-C03: PKCS7 Padding 正確性"""
        from services.newebpay import _pkcs7_pad, _pkcs7_unpad

        for length in [1, 7, 15, 16, 17, 31, 32, 33]:
            data = b"x" * length
            padded = _pkcs7_pad(data)
            assert len(padded) % 16 == 0
            unpadded = _pkcs7_unpad(padded)
            assert unpadded == data
