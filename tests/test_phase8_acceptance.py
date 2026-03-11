"""
Phase 8 Tests - 驗收通過與否
測試 checklist 勾選、驗收通過、要求修改、修改循環
"""
import pytest


async def _create_funded_milestone(seed_project, client_user, checklist=None):
    from services import milestone as ms
    created = await ms.create(seed_project["id"], client_user["id"], {
        "title": "驗收測試",
        "description": "測試用",
        "amount": 10000,
        "checklist": checklist or ["功能A", "功能B", "功能C"],
    })
    await ms.handle_payment_authorized(created["id"], "NP_mock")
    return await ms.get_by_id(created["id"])


async def _submit_delivery(milestone_id, freelancer_id):
    from services import milestone as ms
    return await ms.submit_delivery(milestone_id, freelancer_id, {
        "file_url": "https://s3/delivery.zip",
        "file_name": "delivery.zip",
        "file_size": 2048,
        "content_hash": "sha256:test_hash",
        "description": "交付物提交",
    })


# ============================================================
# P8: Happy Path — 驗收通過
# ============================================================

class TestChecklistAndApprove:
    @pytest.mark.asyncio
    async def test_check_single_item(self, seed_project, client_user, freelancer_user):
        """P8-01: 勾選單一驗收項目"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        result = await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)

        assert result["checklist"][0]["checked"] is True
        assert "status_light" in result

    @pytest.mark.asyncio
    async def test_all_checked_green_light(self, seed_project, client_user, freelancer_user):
        """P8-02: 全部勾選 → 綠燈"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 1, True)
        result = await ms.update_checklist(ms_obj["id"], client_user["id"], 2, True)

        assert result["status_light"] == "green"

    @pytest.mark.asyncio
    async def test_partial_checked_yellow_light(self, seed_project, client_user, freelancer_user):
        """P8-03: 部分勾選 → 黃燈"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        result = await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)

        assert result["status_light"] == "yellow"

    @pytest.mark.asyncio
    async def test_none_checked_red_light(self, seed_project, client_user, freelancer_user):
        """P8-04: 零勾選 → 紅燈"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        # 勾選再取消
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        result = await ms.update_checklist(ms_obj["id"], client_user["id"], 0, False)

        assert result["status_light"] == "red"

    @pytest.mark.asyncio
    async def test_approve_milestone(self, seed_project, client_user, freelancer_user):
        """P8-05: 全勾選後驗收通過"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 1, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 2, True)

        approved = await ms.approve_milestone(ms_obj["id"], client_user["id"])
        assert approved["status"] == "accepted"


# ============================================================
# P8: Happy Path — 要求修改
# ============================================================

class TestRevisionFlow:
    @pytest.mark.asyncio
    async def test_request_revision(self, seed_project, client_user, freelancer_user):
        """P8-06: 要求修改"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        result = await ms.request_revision(ms_obj["id"], client_user["id"], "logo 需調整")

        assert result["status"] == "revision_requested"
        assert result["revision_count"] == 1

    @pytest.mark.asyncio
    async def test_resubmit_after_revision(self, seed_project, client_user, freelancer_user):
        """P8-07: 修改後重新提交"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        await ms.request_revision(ms_obj["id"], client_user["id"], "需修改")

        # Freelancer 重新提交
        resubmitted = await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "https://s3/v2.zip",
            "file_name": "v2.zip",
            "file_size": 3000,
            "content_hash": "sha256:v2_hash",
            "description": "第二版交付",
        })

        assert resubmitted["status"] == "submitted"

    @pytest.mark.asyncio
    async def test_revision_then_approve(self, seed_project, client_user, freelancer_user):
        """P8-08: 修改後驗收通過"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        await ms.request_revision(ms_obj["id"], client_user["id"], "需修改")

        # 重新提交
        await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "https://s3/v2.zip", "file_name": "v2.zip",
            "file_size": 3000, "content_hash": "sha256:v2",
        })

        # 全勾選
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 1, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 2, True)

        approved = await ms.approve_milestone(ms_obj["id"], client_user["id"])
        assert approved["status"] == "accepted"

    @pytest.mark.asyncio
    async def test_multiple_revision_cycles(self, seed_project, client_user, freelancer_user):
        """P8-09: 多次修改循環"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        from services import milestone as ms

        # Cycle 1: submit → revision
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])
        rev1 = await ms.request_revision(ms_obj["id"], client_user["id"], "第一次修改")
        assert rev1["revision_count"] == 1

        # Cycle 2: submit → revision
        await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "v2", "file_name": "v2.zip", "file_size": 1, "content_hash": "v2",
        })
        rev2 = await ms.request_revision(ms_obj["id"], client_user["id"], "第二次修改")
        assert rev2["revision_count"] == 2

        # Final submit → approve
        await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "v3", "file_name": "v3.zip", "file_size": 1, "content_hash": "v3",
        })
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 1, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 2, True)
        approved = await ms.approve_milestone(ms_obj["id"], client_user["id"])
        assert approved["status"] == "accepted"


# ============================================================
# P8: Error Cases
# ============================================================

class TestAcceptanceErrors:
    @pytest.mark.asyncio
    async def test_approve_incomplete_checklist(self, seed_project, client_user, freelancer_user):
        """P8-E01: 未全勾選就 approve"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import BusinessRuleError

        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)

        with pytest.raises(BusinessRuleError):
            await ms.approve_milestone(ms_obj["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_non_client_approve(self, seed_project, client_user, freelancer_user):
        """P8-E02: 非 Client 驗收"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await ms.approve_milestone(ms_obj["id"], freelancer_user["id"])

    @pytest.mark.asyncio
    async def test_non_client_request_revision(self, seed_project, client_user, freelancer_user):
        """P8-E03: 非 Client 要求修改"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await ms.request_revision(ms_obj["id"], freelancer_user["id"], "不應該")

    @pytest.mark.asyncio
    async def test_approve_non_submitted(self, seed_project, client_user):
        """P8-E04: 非 submitted 驗收"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)

        from services import milestone as ms
        from core.errors import StateConflictError

        with pytest.raises(StateConflictError):
            await ms.approve_milestone(ms_obj["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_revision_non_submitted(self, seed_project, client_user):
        """P8-E05: 非 submitted 要求修改"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)

        from services import milestone as ms
        from core.errors import StateConflictError

        with pytest.raises(StateConflictError):
            await ms.request_revision(ms_obj["id"], client_user["id"], "不應該")

    @pytest.mark.asyncio
    async def test_checklist_index_out_of_range(self, seed_project, client_user, freelancer_user):
        """P8-E06: checklist index 超出範圍"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import ValidationError

        with pytest.raises(ValidationError):
            await ms.update_checklist(ms_obj["id"], client_user["id"], 5, True)

    @pytest.mark.asyncio
    async def test_checklist_non_submitted(self, seed_project, client_user):
        """P8-E07: 非 submitted 勾選 checklist"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)

        from services import milestone as ms
        from core.errors import StateConflictError

        with pytest.raises(StateConflictError):
            await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
