"""
Batch 3 Tests - ContractService + AuditService + DeliverableService
"""
import pytest


# ============================================================
# T3-1: AuditService
# ============================================================

class TestAudit:
    @pytest.mark.asyncio
    async def test_log_action_returns_hash(self):
        from services import audit

        log = await audit.log_action("proj_001", "user_001", "test_action", {
            "key": "value", "amount": 5000,
        })

        assert log["id"].startswith("log_")
        assert log["action"] == "test_action"
        assert log["payload_hash"].startswith("sha256:")

    @pytest.mark.asyncio
    async def test_hash_is_deterministic(self):
        """同樣的 payload 應該產生同樣的 hash"""
        from services import audit

        log1 = await audit.log_action("proj_001", "user_001", "act1", {"a": 1, "b": 2})
        log2 = await audit.log_action("proj_001", "user_001", "act2", {"b": 2, "a": 1})

        # sorted JSON → same hash even if key order differs
        assert log1["payload_hash"] == log2["payload_hash"]

    @pytest.mark.asyncio
    async def test_get_by_project(self):
        from services import audit

        await audit.log_action("proj_A", "user_001", "action1", {"x": 1})
        await audit.log_action("proj_A", "user_001", "action2", {"x": 2})
        await audit.log_action("proj_B", "user_001", "action3", {"x": 3})

        result = await audit.get_by_project("proj_A")
        assert len(result["data"]) == 2

    @pytest.mark.asyncio
    async def test_get_by_project_filter_action(self):
        from services import audit

        await audit.log_action("proj_A", "user_001", "spec_generated", {"v": 1})
        await audit.log_action("proj_A", "user_001", "spec_confirmed", {"v": 2})
        await audit.log_action("proj_A", "user_001", "spec_generated", {"v": 3})

        result = await audit.get_by_project("proj_A", action="spec_generated")
        assert len(result["data"]) == 2

    @pytest.mark.asyncio
    async def test_verify_integrity_valid(self):
        from services import audit

        log = await audit.log_action("proj_001", "user_001", "test", {"data": "ok"})
        result = await audit.verify_integrity(log["id"])

        assert result["valid"] is True

    @pytest.mark.asyncio
    async def test_verify_integrity_tampered(self):
        """篡改 payload 後 verify 應該 fail"""
        from services import audit

        log = await audit.log_action("proj_001", "user_001", "test", {"data": "original"})

        # 手動篡改 payload
        for item in audit._audit_logs:
            if item["id"] == log["id"]:
                item["payload"]["data"] = "tampered"
                break

        result = await audit.verify_integrity(log["id"])
        assert result["valid"] is False

    @pytest.mark.asyncio
    async def test_pagination(self):
        from services import audit

        for i in range(25):
            await audit.log_action("proj_P", "user_001", "action", {"i": i})

        page1 = await audit.get_by_project("proj_P", limit=10)
        assert len(page1["data"]) == 10
        assert page1["has_more"] is True

        page2 = await audit.get_by_project("proj_P", limit=10, cursor=page1["next_cursor"])
        assert len(page2["data"]) == 10


# ============================================================
# T3-2: ContractService
# ============================================================

class TestContract:
    @pytest.mark.asyncio
    async def test_generate_contract(self, seed_project, client_user):
        from services import contract

        result = await contract.generate(seed_project["id"], client_user["id"])

        assert result["status"] == "draft"
        assert result["final_doc_hash"].startswith("sha256:")
        assert "content_md" in result

    @pytest.mark.asyncio
    async def test_generate_with_custom_terms(self, seed_project, client_user):
        from services import contract
        import json

        custom = {"scope": "Custom scope", "payment_terms": "Net 30"}
        result = await contract.generate(seed_project["id"], client_user["id"], custom)

        assert json.loads(result["content_md"])["scope"] == "Custom scope"

    @pytest.mark.asyncio
    async def test_generate_forbidden_non_client(self, seed_project, freelancer_user):
        from services import contract
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await contract.generate(seed_project["id"], freelancer_user["id"])

    @pytest.mark.asyncio
    async def test_sign_client_then_freelancer(self, seed_project, client_user, freelancer_user):
        """雙方簽署: client → pending, freelancer → active"""
        from services import contract

        c = await contract.generate(seed_project["id"], client_user["id"])

        # Client 簽
        c = await contract.sign(c["id"], client_user["id"], True, "1.2.3.4")
        assert c["status"] == "pending_signature"

        # Freelancer 簽
        c = await contract.sign(c["id"], freelancer_user["id"], True, "5.6.7.8")
        assert c["status"] == "active"

    @pytest.mark.asyncio
    async def test_sign_without_agree_raises(self, seed_project, client_user):
        from services import contract
        from core.errors import ValidationError

        c = await contract.generate(seed_project["id"], client_user["id"])

        with pytest.raises(ValidationError):
            await contract.sign(c["id"], client_user["id"], False)

    @pytest.mark.asyncio
    async def test_sign_duplicate_raises(self, seed_project, client_user):
        """同一個人不能簽兩次"""
        from services import contract
        from core.errors import StateConflictError

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)

        with pytest.raises(StateConflictError):
            await contract.sign(c["id"], client_user["id"], True)

    @pytest.mark.asyncio
    async def test_no_duplicate_active_contract(self, seed_project, client_user, freelancer_user):
        """同一 project 不能有兩個 active contract"""
        from services import contract
        from core.errors import StateConflictError

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)
        await contract.sign(c["id"], freelancer_user["id"], True)

        with pytest.raises(StateConflictError):
            await contract.generate(seed_project["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_get_by_project(self, seed_project, client_user):
        from services import contract

        await contract.generate(seed_project["id"], client_user["id"])
        found = await contract.get_by_project(seed_project["id"])

        assert found is not None
        assert found["project_id"] == seed_project["id"]

    @pytest.mark.asyncio
    async def test_outsider_cannot_view(self, seed_project, client_user):
        """非參與者不能看合約"""
        from services import contract
        from core.errors import ForbiddenError

        c = await contract.generate(seed_project["id"], client_user["id"])

        with pytest.raises(ForbiddenError):
            await contract.get_by_id(c["id"], "outsider_user_999")


# ============================================================
# T3-3: DeliverableService
# ============================================================

class TestDeliverable:
    @pytest.mark.asyncio
    async def test_submit_delivery(self, freelancer_user):
        from services import file as file_svc, deliverable

        content = b"fake zip file content here " * 100  # ~2.7KB
        uploaded = await file_svc.upload(
            user_id=freelancer_user["id"],
            file_content=content,
            file_name="delivery.zip",
            mime_type="application/zip",
            attachable_type="deliverable",
            attachable_id="mile_001",
        )

        result = await deliverable.submit(
            milestone_id="mile_001",
            user_id=freelancer_user["id"],
            attachment_id=uploaded["id"],
            description="MVP 交付",
        )

        assert result["id"].startswith("dlv_")
        assert result["status"] == "submitted"
        assert result["attachment_id"] == uploaded["id"]

    @pytest.mark.asyncio
    async def test_file_too_large_raises(self, freelancer_user):
        """大小驗證在 file_svc.upload 做，不在 deliverable.submit"""
        from services import file as file_svc
        from core.errors import ApiError

        huge_content = b"x" * (51 * 1024 * 1024)  # 51MB

        with pytest.raises(ApiError) as exc_info:
            await file_svc.upload(
                freelancer_user["id"], huge_content, "huge.zip", "application/zip",
            )
        assert exc_info.value.status_code == 400

    @pytest.mark.asyncio
    async def test_invalid_mime_type_raises(self, freelancer_user):
        from services import file as file_svc
        from core.errors import ApiError

        with pytest.raises(ApiError) as exc_info:
            await file_svc.upload(
                freelancer_user["id"], b"content", "script.exe", "application/x-msdownload",
            )
        assert exc_info.value.status_code == 400

    @pytest.mark.asyncio
    async def test_verify_hash(self, freelancer_user):
        from services import file as file_svc, deliverable

        uploaded = await file_svc.upload(
            freelancer_user["id"], b"test content", "test.pdf", "application/pdf",
        )
        result = await deliverable.submit(
            "mile_001", freelancer_user["id"], attachment_id=uploaded["id"],
        )

        verify = await deliverable.verify_hash(result["id"])
        assert verify["valid"] is True

    @pytest.mark.asyncio
    async def test_get_by_milestone(self, freelancer_user):
        from services import file as file_svc, deliverable

        for name in ["a.pdf", "b.pdf"]:
            up = await file_svc.upload(
                freelancer_user["id"], b"file", name, "application/pdf",
            )
            await deliverable.submit("mile_X", freelancer_user["id"], attachment_id=up["id"])

        items = await deliverable.get_by_milestone("mile_X")
        assert len(items) == 2
