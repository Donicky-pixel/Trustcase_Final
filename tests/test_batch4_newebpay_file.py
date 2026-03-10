"""
Batch 4 Tests - NewebPayService + FileService
"""
import pytest


# ============================================================
# T4-1: NewebPayService (mock 模式)
# ============================================================

class TestNewebPay:
    @pytest.mark.asyncio
    async def test_create_payment(self):
        from services import newebpay

        result = await newebpay.create_payment(
            milestone_id="mile_001",
            amount=5000,
            description="里程碑入金測試",
        )

        assert "payment_id" in result
        assert "order_no" in result
        assert result["order_no"].startswith("TXN_")
        assert "checkout_url" in result
        assert result["amount"] == 5000
        assert result["status"] == "pending"

    @pytest.mark.asyncio
    async def test_handle_notify_success(self):
        from services import newebpay

        payment = await newebpay.create_payment("mile_001", 5000, "test")

        result = await newebpay.handle_notify({
            "MerchantOrderNo": payment["order_no"],
            "Status": "SUCCESS",
            "TradeNo": "NP_test_123",
        })

        assert result["status"] == "processed"
        assert result["payment_status"] == "authorized"
        assert result["milestone_id"] == "mile_001"

    @pytest.mark.asyncio
    async def test_handle_notify_failure(self):
        from services import newebpay

        payment = await newebpay.create_payment("mile_001", 5000, "test")

        result = await newebpay.handle_notify({
            "MerchantOrderNo": payment["order_no"],
            "Status": "FAIL",
        })

        assert result["payment_status"] == "failed"

    @pytest.mark.asyncio
    async def test_handle_notify_unknown_order(self):
        from services import newebpay

        result = await newebpay.handle_notify({
            "MerchantOrderNo": "TXN_nonexistent",
            "Status": "SUCCESS",
        })

        assert result["status"] == "error"

    @pytest.mark.asyncio
    async def test_capture_payment(self):
        from services import newebpay

        payment = await newebpay.create_payment("mile_001", 5000, "test")

        # 先授權
        await newebpay.handle_notify({
            "MerchantOrderNo": payment["order_no"],
            "Status": "SUCCESS",
            "TradeNo": "NP_test_456",
        })

        # 請款
        result = await newebpay.capture_payment(payment["payment_id"])

        assert result["status"] == "success"
        assert result["amount"] == 5000
        assert "captured_at" in result

    @pytest.mark.asyncio
    async def test_capture_not_authorized_fails(self):
        """pending 狀態不能請款"""
        from services import newebpay

        payment = await newebpay.create_payment("mile_001", 5000, "test")
        result = await newebpay.capture_payment(payment["payment_id"])

        assert result["status"] == "error"

    @pytest.mark.asyncio
    async def test_refund_payment(self):
        from services import newebpay

        payment = await newebpay.create_payment("mile_001", 5000, "test")

        result = await newebpay.refund_payment(payment["payment_id"])
        assert result["status"] == "success"
        assert result["refund_amount"] == 5000

    @pytest.mark.asyncio
    async def test_refund_partial_amount(self):
        from services import newebpay

        payment = await newebpay.create_payment("mile_001", 5000, "test")
        result = await newebpay.refund_payment(payment["payment_id"], amount=2000)

        assert result["refund_amount"] == 2000

    @pytest.mark.asyncio
    async def test_get_by_milestone(self):
        from services import newebpay

        await newebpay.create_payment("mile_A", 1000, "test")
        await newebpay.create_payment("mile_B", 2000, "test")

        found = await newebpay.get_by_milestone("mile_A")
        assert found is not None
        assert found["amount"] == 1000

    @pytest.mark.asyncio
    async def test_full_payment_flow(self):
        """完整流程: create → notify → capture"""
        from services import newebpay

        # 1. Create
        p = await newebpay.create_payment("mile_flow", 8000, "完整流程測試")
        assert p["status"] == "pending"

        # 2. Notify (授權成功)
        n = await newebpay.handle_notify({
            "MerchantOrderNo": p["order_no"],
            "Status": "SUCCESS",
            "TradeNo": "NP_flow_789",
        })
        assert n["payment_status"] == "authorized"

        # 3. Capture (請款)
        c = await newebpay.capture_payment(p["payment_id"])
        assert c["status"] == "success"

        # Verify final state
        record = await newebpay.get_by_milestone("mile_flow")
        assert record["status"] == "captured"


# ============================================================
# T4-2: FileService (in-memory 模式)
# ============================================================

class TestFile:
    @pytest.mark.asyncio
    async def test_upload_file(self, client_user):
        from services import file as file_svc

        content = b"Hello TrustCase! " * 100

        result = await file_svc.upload(
            user_id=client_user["id"],
            file_content=content,
            file_name="readme.pdf",
            mime_type="application/pdf",
            attachable_type="general",
            attachable_id="proj_001",
        )

        assert "id" in result
        assert result["filename"] == "readme.pdf"
        assert result["file_size"] == len(content)

        assert len(result["sha256"]) == 64  # SHA-256 hex digest
        assert "file_url" in result

    @pytest.mark.asyncio
    async def test_upload_too_large_raises(self, client_user):
        from services import file as file_svc
        from core.errors import ApiError

        huge = b"x" * (51 * 1024 * 1024)

        with pytest.raises(ApiError) as exc:
            await file_svc.upload(client_user["id"], huge, "big.zip", "application/zip")
        assert exc.value.status_code == 400

    @pytest.mark.asyncio
    async def test_upload_bad_mime_raises(self, client_user):
        from services import file as file_svc
        from core.errors import ApiError

        with pytest.raises(ApiError) as exc:
            await file_svc.upload(client_user["id"], b"evil", "virus.exe", "application/x-msdownload")
        assert exc.value.status_code == 400

    @pytest.mark.asyncio
    async def test_get_by_id(self, client_user):
        from services import file as file_svc

        uploaded = await file_svc.upload(
            client_user["id"], b"test content", "test.pdf", "application/pdf",
        )

        found = await file_svc.get_by_id(uploaded["id"])
        assert found is not None
        assert found["file_name"] == "test.pdf"

    @pytest.mark.asyncio
    async def test_get_by_id_not_found(self):
        from services import file as file_svc

        found = await file_svc.get_by_id("file_nonexistent")
        assert found is None

    @pytest.mark.asyncio
    async def test_list_by_context(self, client_user):
        from services import file as file_svc

        await file_svc.upload(client_user["id"], b"a", "a.pdf", "application/pdf",
                              attachable_type="deliverable", attachable_id="mile_001")
        await file_svc.upload(client_user["id"], b"b", "b.pdf", "application/pdf",
                              attachable_type="deliverable", attachable_id="mile_001")
        await file_svc.upload(client_user["id"], b"c", "c.pdf", "application/pdf",
                              attachable_type="evidence", attachable_id="mile_001")

        items = await file_svc.list_by_context("deliverable", "mile_001")
        assert len(items) == 2

    @pytest.mark.asyncio
    async def test_delete(self, client_user):
        from services import file as file_svc

        uploaded = await file_svc.upload(
            client_user["id"], b"delete me", "temp.pdf", "application/pdf",
        )

        result = await file_svc.delete(uploaded["id"], client_user["id"])
        assert result["deleted"] is True

        found = await file_svc.get_by_id(uploaded["id"])
        assert found is None

    @pytest.mark.asyncio
    async def test_download_url_fallback(self, client_user):
        """沒有 Storage 時 file_url 仍應存在（mock URL）"""
        from services import file as file_svc

        uploaded = await file_svc.upload(
            client_user["id"], b"test", "test.pdf", "application/pdf",
        )

        found = await file_svc.get_by_id(uploaded["id"])
        assert found is not None
        assert "file_url" in found
        assert found["file_url"]  # in-memory 回傳 mock URL

    @pytest.mark.asyncio
    async def test_content_hash_consistency(self, client_user):
        """同樣的內容上傳兩次，hash 應該一致"""
        from services import file as file_svc

        content = b"deterministic content"
        r1 = await file_svc.upload(client_user["id"], content, "a.pdf", "application/pdf")
        r2 = await file_svc.upload(client_user["id"], content, "b.pdf", "application/pdf")

        assert r1["sha256"] == r2["sha256"]
