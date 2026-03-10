"""
Phase 7 Tests - 交付物上傳與提交
測試檔案上傳、交付物提交、SHA-256 驗證
"""
import pytest


# ============================================================
# Helper
# ============================================================

async def _create_funded_milestone(seed_project, client_user):
    """Helper: 建立並入金一個里程碑"""
    from services import milestone as ms

    created = await ms.create(seed_project["id"], client_user["id"], {
        "title": "交付測試",
        "description": "測試用里程碑",
        "amount": 10000,
        "checklist": ["功能完成", "測試通過", "文件完成"],
    })
    await ms.handle_payment_authorized(created["id"], "NP_mock_001")
    return await ms.get_by_id(created["id"])


# ============================================================
# P7: Happy Path
# ============================================================

class TestDeliverableUpload:
    @pytest.mark.asyncio
    async def test_upload_file(self, freelancer_user):
        """P7-01: 上傳檔案"""
        from services import file as file_svc

        content = b"Hello, this is test file content"
        result = await file_svc.upload(
            user_id=freelancer_user["id"],
            file_content=content,
            file_name="test_doc.pdf",
            mime_type="application/pdf",
            attachable_type="deliverable",
        )

        assert result["id"].startswith("file_")
        assert result["sha256"] is not None
        assert len(result["sha256"]) == 64  # hex, no prefix
        assert result["file_url"] is not None
        assert result["filename"] == "test_doc.pdf"

    @pytest.mark.asyncio
    async def test_submit_deliverable(self, seed_project, client_user, freelancer_user):
        """P7-02: 提交交付物"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        from services import milestone as ms

        result = await ms.submit_delivery(ms_obj["id"], freelancer_user["id"], {
            "file_url": "https://s3/test.zip",
            "file_name": "test.zip",
            "file_size": 2048,
            "content_hash": "sha256:abc123",
            "description": "第一版交付",
        })

        assert result["status"] == "submitted"

    @pytest.mark.asyncio
    async def test_submit_deliverable_via_attachment(self, seed_project, client_user, freelancer_user):
        """P7-02b: 透過 attachment_id 提交交付物"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        from services import file as file_svc
        from services import deliverable

        # 先上傳檔案
        upload_result = await file_svc.upload(
            user_id=freelancer_user["id"],
            file_content=b"deliverable content here",
            file_name="output.zip",
            mime_type="application/zip",
        )

        # 透過 attachment_id 建立交付物
        dlv = await deliverable.submit(
            milestone_id=ms_obj["id"],
            user_id=freelancer_user["id"],
            attachment_id=upload_result["id"],
            description="透過附件提交",
        )

        assert dlv["id"].startswith("dlv_")
        assert dlv["attachment_id"] == upload_result["id"]
        assert dlv["delivery"]["sha256"] == upload_result["sha256"]

    @pytest.mark.asyncio
    async def test_verify_hash(self, freelancer_user):
        """P7-05: SHA-256 驗證"""
        from services import deliverable

        content = b"hash verification test content"
        dlv = await deliverable.submit(
            milestone_id="mile_test",
            user_id=freelancer_user["id"],
            file_content=content,
            file_name="verify_test.zip",
            mime_type="application/zip",
        )

        verification = await deliverable.verify_hash(dlv["id"])
        assert verification["valid"] is True
        assert verification["stored_hash"] == verification["calculated_hash"]

    @pytest.mark.asyncio
    async def test_get_file_info(self, freelancer_user):
        """P7-06: 取得檔案資訊"""
        from services import file as file_svc

        upload = await file_svc.upload(
            user_id=freelancer_user["id"],
            file_content=b"file info test",
            file_name="info.pdf",
            mime_type="application/pdf",
        )

        info = await file_svc.get_by_id(upload["id"])
        assert info is not None
        assert info["filename"] == "info.pdf"
        assert info["file_size"] == len(b"file info test")
        assert info["mime_type"] == "application/pdf"


# ============================================================
# P7: Error Cases
# ============================================================

class TestDeliverableErrors:
    @pytest.mark.asyncio
    async def test_submit_non_freelancer_raises(self, seed_project, client_user):
        """P7-E01: 非 Freelancer 提交"""
        ms_obj = await _create_funded_milestone(seed_project, client_user)
        from services import milestone as ms
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await ms.submit_delivery(ms_obj["id"], client_user["id"], {
                "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "x",
            })

    @pytest.mark.asyncio
    async def test_submit_non_funded_raises(self, seed_project, client_user, freelancer_user):
        """P7-E02: 非 funded 提交"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "Not funded", "description": "test", "amount": 5000,
        })

        with pytest.raises(StateConflictError):
            await ms.submit_delivery(created["id"], freelancer_user["id"], {
                "file_url": "x", "file_name": "x", "file_size": 1,
            })

    @pytest.mark.asyncio
    async def test_file_too_large(self, freelancer_user):
        """P7-E03: 檔案超過 50MB"""
        from services import file as file_svc
        from core.errors import ApiError

        big_content = b"x" * (50 * 1024 * 1024 + 1)

        with pytest.raises(ApiError):
            await file_svc.upload(
                user_id=freelancer_user["id"],
                file_content=big_content,
                file_name="huge.zip",
                mime_type="application/zip",
            )

    @pytest.mark.asyncio
    async def test_invalid_mime_type(self, freelancer_user):
        """P7-E04: 不允許的 MIME type"""
        from services import file as file_svc
        from core.errors import ApiError

        with pytest.raises(ApiError):
            await file_svc.upload(
                user_id=freelancer_user["id"],
                file_content=b"evil binary",
                file_name="virus.exe",
                mime_type="application/x-msdownload",
            )

    @pytest.mark.asyncio
    async def test_nonexistent_deliverable(self):
        """P7-E06: 不存在的交付物"""
        from services import deliverable
        from core.errors import NotFoundError

        with pytest.raises(NotFoundError):
            await deliverable.verify_hash("dlv_nonexistent")


# ============================================================
# P7: 檔案完整性
# ============================================================

class TestFileIntegrity:
    @pytest.mark.asyncio
    async def test_same_content_same_hash(self, freelancer_user):
        """P7-H01: 相同內容相同 hash"""
        from services import file as file_svc

        content = b"identical content for hash test"
        r1 = await file_svc.upload(freelancer_user["id"], content, "a.pdf", "application/pdf")
        r2 = await file_svc.upload(freelancer_user["id"], content, "b.pdf", "application/pdf")

        assert r1["sha256"] == r2["sha256"]

    @pytest.mark.asyncio
    async def test_different_content_different_hash(self, freelancer_user):
        """P7-H02: 不同內容不同 hash"""
        from services import file as file_svc

        r1 = await file_svc.upload(freelancer_user["id"], b"content A", "a.pdf", "application/pdf")
        r2 = await file_svc.upload(freelancer_user["id"], b"content B", "b.pdf", "application/pdf")

        assert r1["sha256"] != r2["sha256"]

    @pytest.mark.asyncio
    async def test_hash_format(self, freelancer_user):
        """P7-H03: hash 格式 64 字元 hex"""
        from services import file as file_svc
        import re

        result = await file_svc.upload(freelancer_user["id"], b"test", "t.pdf", "application/pdf")

        assert len(result["sha256"]) == 64
        assert re.match(r'^[0-9a-f]{64}$', result["sha256"])
