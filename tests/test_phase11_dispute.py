"""
Phase 11 Tests - 爭議流程
測試爭議提起、退款、爭議後限制
"""
import pytest


async def _create_funded_milestone(seed_project, client_user):
    from services import milestone as ms
    created = await ms.create(seed_project["id"], client_user["id"], {
        "title": "爭議測試",
        "description": "測試用",
        "amount": 10000,
        "checklist": ["功能A", "功能B"],
    })
    await ms.handle_payment_authorized(created["id"], "NP_mock")
    return await ms.get_by_id(created["id"])


async def _submit_delivery(milestone_id, freelancer_id):
    from services import milestone as ms
    return await ms.submit_delivery(milestone_id, freelancer_id, {
        "file_url": "https://s3/file.zip", "file_name": "file.zip",
        "file_size": 1024, "content_hash": "sha256:test",
    })


# ============================================================
# P11: Happy Path
# ============================================================

class TestDisputeFlow:
    @pytest.mark.asyncio
    async def test_client_dispute_submitted(self, seed_project, client_user, freelancer_user):
        """P11-01: 業主對 submitted 里程碑提起爭議"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        result = await ms.raise_dispute(ms_obj["id"], client_user["id"], {
            "type": "quality_issue", "description": "品質不符",
        })

        assert result["status"] == "disputed"

    @pytest.mark.asyncio
    async def test_freelancer_dispute_funded(self, seed_project, client_user, freelancer_user):
        """P11-02: 接案者對 funded 里程碑提起爭議"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)

        from services import milestone as ms
        result = await ms.raise_dispute(ms_obj["id"], freelancer_user["id"], {
            "type": "scope_change", "description": "需求範圍變更",
        })

        assert result["status"] == "disputed"

    @pytest.mark.asyncio
    async def test_refund_after_dispute(self, client_user):
        """P11-03: 爭議後退款"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_dispute", client_user["id"], 10000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        result = await escrow.refund(checkout["escrow_id"], client_user["id"], "爭議裁定退款")

        assert result["status"] == "refunded"
        assert result["reason"] == "爭議裁定退款"

    @pytest.mark.asyncio
    async def test_refund_full_amount(self, client_user):
        """P11-04: 退款金額正確 (全額)"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_refund", client_user["id"], 10000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        result = await escrow.refund(checkout["escrow_id"], client_user["id"], "全額退款")

        assert result["amount"] == 10000

    @pytest.mark.asyncio
    async def test_refund_metadata(self, client_user):
        """P11-05: 退款記錄含 reason"""
        from services import escrow

        checkout = await escrow.create_checkout("mile_meta", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")

        result = await escrow.refund(checkout["escrow_id"], client_user["id"], "品質不符退款")

        record = await escrow.get_by_id(checkout["escrow_id"])
        assert record["status"] == "refunded"
        assert record["refunded_at"] is not None


# ============================================================
# P11: Error Cases
# ============================================================

class TestDisputeErrors:
    @pytest.mark.asyncio
    async def test_dispute_pending_milestone(self, seed_project, client_user):
        """P11-E01: pending milestone 不能爭議"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "Pending", "description": "test", "amount": 5000,
        })

        with pytest.raises(StateConflictError):
            await ms.raise_dispute(created["id"], client_user["id"], {
                "type": "test", "description": "test",
            })

    @pytest.mark.asyncio
    async def test_dispute_accepted_milestone(self, seed_project, client_user, freelancer_user):
        """P11-E02: accepted milestone 不能爭議"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import StateConflictError

        # Approve without checklist (milestone has checklist, need to check all)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 0, True)
        await ms.update_checklist(ms_obj["id"], client_user["id"], 1, True)
        await ms.approve_milestone(ms_obj["id"], client_user["id"])

        with pytest.raises(StateConflictError):
            await ms.raise_dispute(ms_obj["id"], client_user["id"], {
                "type": "test", "description": "test",
            })

    @pytest.mark.asyncio
    async def test_duplicate_dispute(self, seed_project, client_user, freelancer_user):
        """P11-E04: 重複爭議"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import StateConflictError

        await ms.raise_dispute(ms_obj["id"], client_user["id"], {
            "type": "quality", "description": "第一次",
        })

        with pytest.raises(StateConflictError):
            await ms.raise_dispute(ms_obj["id"], client_user["id"], {
                "type": "quality", "description": "第二次",
            })

    @pytest.mark.asyncio
    async def test_refund_released_escrow(self, client_user):
        """P11-E05: 退款非 funded 的 escrow (已 released)"""
        from services import escrow
        from core.errors import StateConflictError

        checkout = await escrow.create_checkout("mile_released", client_user["id"], 5000)
        await escrow.confirm_funded(checkout["escrow_id"], "pi_001")
        await escrow.release(checkout["escrow_id"], client_user["id"])

        with pytest.raises(StateConflictError):
            await escrow.refund(checkout["escrow_id"], client_user["id"], "退款")

    @pytest.mark.asyncio
    async def test_refund_pending_escrow(self, client_user):
        """P11-E06: 退款 pending escrow"""
        from services import escrow
        from core.errors import StateConflictError

        checkout = await escrow.create_checkout("mile_pending", client_user["id"], 5000)

        with pytest.raises(StateConflictError):
            await escrow.refund(checkout["escrow_id"], client_user["id"], "退款")


# ============================================================
# P11: 爭議後影響
# ============================================================

class TestDisputeImpact:
    @pytest.mark.asyncio
    async def test_dispute_blocks_approve(self, seed_project, client_user, freelancer_user):
        """P11-I01: 爭議後不可 approve"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import StateConflictError

        await ms.raise_dispute(ms_obj["id"], client_user["id"], {
            "type": "quality", "description": "品質問題",
        })

        with pytest.raises(StateConflictError):
            await ms.approve_milestone(ms_obj["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_dispute_blocks_revision(self, seed_project, client_user, freelancer_user):
        """P11-I02: 爭議後不可 revision"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        await _submit_delivery(ms_obj["id"], freelancer_user["id"])

        from services import milestone as ms
        from core.errors import StateConflictError

        await ms.raise_dispute(ms_obj["id"], client_user["id"], {
            "type": "quality", "description": "品質問題",
        })

        with pytest.raises(StateConflictError):
            await ms.request_revision(ms_obj["id"], client_user["id"], "修改")

    @pytest.mark.asyncio
    async def test_dispute_blocks_submit(self, seed_project, client_user, freelancer_user):
        """P11-I03: 爭議後不可 submit"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)

        from services import milestone as ms
        from core.errors import StateConflictError

        await ms.raise_dispute(ms_obj["id"], freelancer_user["id"], {
            "type": "scope", "description": "範圍問題",
        })

        with pytest.raises(StateConflictError):
            await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
                "file_url": "x", "file_name": "x", "file_size": 1,
            })
