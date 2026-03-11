"""
Phase 4 Tests - 合約簽署
測試合約生成、簽署、查看、完整性驗證
"""
import pytest


# ============================================================
# P4: Happy Path
# ============================================================

class TestContractGenerate:
    @pytest.mark.asyncio
    async def test_generate_contract(self, seed_project, client_user):
        """P4-01: 業主生成合約"""
        from services import contract

        c = await contract.generate(seed_project["id"], client_user["id"])

        assert c["id"].startswith("cont_")
        assert c["status"] == "draft"
        assert c["project_id"] == seed_project["id"]
        assert c["final_doc_hash"].startswith("sha256:")
        assert c["content_md"] is not None

    @pytest.mark.asyncio
    async def test_generate_with_custom_terms(self, seed_project, client_user):
        """P4-02: 自訂條款生成合約"""
        from services import contract

        custom_terms = {
            "scope": "Custom scope",
            "payment_terms": "Monthly payment",
            "ip_assignment": "shared",
        }
        c = await contract.generate(seed_project["id"], client_user["id"], terms=custom_terms)

        assert c["status"] == "draft"
        assert "Custom scope" in c["content_md"]


class TestContractSign:
    @pytest.mark.asyncio
    async def test_client_sign_draft(self, seed_project, client_user):
        """P4-03: 業主簽署 draft 合約 → pending_signature"""
        from services import contract

        c = await contract.generate(seed_project["id"], client_user["id"])
        signed = await contract.sign(c["id"], client_user["id"], True)

        assert signed["status"] == "pending_signature"

    @pytest.mark.asyncio
    async def test_freelancer_sign_completes(self, seed_project, client_user, freelancer_user):
        """P4-04: 接案者簽署 → active (雙方都簽完)"""
        from services import contract

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)
        signed = await contract.sign(c["id"], freelancer_user["id"], True)

        assert signed["status"] == "active"

    @pytest.mark.asyncio
    async def test_view_contract(self, seed_project, client_user, freelancer_user):
        """P4-05: 參與者查看合約"""
        from services import contract

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)
        await contract.sign(c["id"], freelancer_user["id"], True)

        result = await contract.get_by_id(c["id"], client_user["id"])
        assert result is not None
        assert result["status"] == "active"

    @pytest.mark.asyncio
    async def test_list_user_contracts(self, seed_project, client_user):
        """P4-06: 我的合約列表"""
        from services import contract

        await contract.generate(seed_project["id"], client_user["id"])

        result = await contract.list_by_user(client_user["id"])
        assert len(result["data"]) >= 1


# ============================================================
# P4: Error Cases
# ============================================================

class TestContractErrors:
    @pytest.mark.asyncio
    async def test_non_client_generate(self, seed_project, freelancer_user):
        """P4-E01: 非 Client 生成合約"""
        from services import contract
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await contract.generate(seed_project["id"], freelancer_user["id"])

    @pytest.mark.asyncio
    async def test_duplicate_active_contract(self, seed_project, client_user, freelancer_user):
        """P4-E02: 重複生成合約 (已有 active)"""
        from services import contract
        from core.errors import StateConflictError

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)
        await contract.sign(c["id"], freelancer_user["id"], True)

        with pytest.raises(StateConflictError):
            await contract.generate(seed_project["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_sign_without_agreeing(self, seed_project, client_user):
        """P4-E03: 未同意條款簽署"""
        from services import contract
        from core.errors import ValidationError

        c = await contract.generate(seed_project["id"], client_user["id"])

        with pytest.raises(ValidationError):
            await contract.sign(c["id"], client_user["id"], False)

    @pytest.mark.asyncio
    async def test_duplicate_signature(self, seed_project, client_user):
        """P4-E04: 重複簽署"""
        from services import contract
        from core.errors import StateConflictError

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)

        with pytest.raises(StateConflictError):
            await contract.sign(c["id"], client_user["id"], True)

    @pytest.mark.asyncio
    async def test_outsider_view_contract(self, seed_project, client_user):
        """P4-E05: 外部人員查看合約"""
        from services import contract
        from core.errors import ForbiddenError

        c = await contract.generate(seed_project["id"], client_user["id"])

        with pytest.raises(ForbiddenError):
            await contract.get_by_id(c["id"], "outsider_user")

    @pytest.mark.asyncio
    async def test_sign_active_contract(self, seed_project, client_user, freelancer_user):
        """P4-E06: 合約已 active 後簽署"""
        from services import contract
        from core.errors import StateConflictError

        c = await contract.generate(seed_project["id"], client_user["id"])
        await contract.sign(c["id"], client_user["id"], True)
        await contract.sign(c["id"], freelancer_user["id"], True)

        # 已 active，不能再簽
        with pytest.raises(StateConflictError):
            await contract.sign(c["id"], client_user["id"], True)


# ============================================================
# P4: 完整性驗證
# ============================================================

class TestContractIntegrity:
    @pytest.mark.asyncio
    async def test_sha256_hash_format(self, seed_project, client_user):
        """P4-V01: SHA-256 hash 格式"""
        from services import contract

        c = await contract.generate(seed_project["id"], client_user["id"])

        assert c["final_doc_hash"].startswith("sha256:")
        assert len(c["final_doc_hash"]) == 71  # sha256: + 64 hex chars
