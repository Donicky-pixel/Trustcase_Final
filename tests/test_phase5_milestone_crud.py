"""
Phase 5 Tests - 里程碑 CRUD
測試里程碑的建立、修改、刪除、列表、金額驗證
"""
import pytest


@pytest.fixture
def active_project(seed_project):
    """已啟動的專案 (繼承 seed_project)"""
    return seed_project


# ============================================================
# P5: Happy Path
# ============================================================

class TestMilestoneCRUD:
    @pytest.mark.asyncio
    async def test_create_single_milestone(self, seed_project, client_user):
        """P5-01: 建立單一里程碑"""
        from services import milestone as ms

        result = await ms.create(seed_project["id"], client_user["id"], {
            "title": "前端頁面開發",
            "description": "完成 RWD 首頁",
            "amount": 40000,
            "checklist": ["首頁 RWD 完成", "後台管理頁面完成", "API 串接完成"],
        })

        assert result["id"].startswith("mile_")
        assert result["status"] == "pending"
        assert result["seq"] == 1
        assert result["title"] == "前端頁面開發"
        assert result["amount"] == 40000
        assert len(result["checklist"]) == 3
        assert all(not item["checked"] for item in result["checklist"])

    @pytest.mark.asyncio
    async def test_create_multiple_milestones_seq(self, seed_project, client_user):
        """P5-02: 建立多個里程碑，seq 自動遞增"""
        from services import milestone as ms

        m1 = await ms.create(seed_project["id"], client_user["id"], {
            "title": "M1 設計", "description": "UI 設計", "amount": 20000,
        })
        m2 = await ms.create(seed_project["id"], client_user["id"], {
            "title": "M2 開發", "description": "前端開發", "amount": 30000,
        })
        m3 = await ms.create(seed_project["id"], client_user["id"], {
            "title": "M3 測試", "description": "整合測試", "amount": 30000,
        })

        assert m1["seq"] == 1
        assert m2["seq"] == 2
        assert m3["seq"] == 3

    @pytest.mark.asyncio
    async def test_update_pending_milestone(self, seed_project, client_user):
        """P5-03: 修改 pending 里程碑"""
        from services import milestone as ms

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "原始標題", "description": "原始描述", "amount": 10000,
        })

        updated = await ms.update(created["id"], client_user["id"], {
            "title": "新標題",
            "amount": 15000,
        })

        assert updated["title"] == "新標題"
        assert updated["amount"] == 15000

    @pytest.mark.asyncio
    async def test_delete_pending_milestone_resequence(self, seed_project, client_user):
        """P5-04: 刪除 pending 里程碑，剩餘 seq 自動重排"""
        from services import milestone as ms

        m1 = await ms.create(seed_project["id"], client_user["id"], {
            "title": "M1", "description": "first", "amount": 10000, "sequence": 1,
        })
        m2 = await ms.create(seed_project["id"], client_user["id"], {
            "title": "M2", "description": "second", "amount": 20000, "sequence": 2,
        })
        m3 = await ms.create(seed_project["id"], client_user["id"], {
            "title": "M3", "description": "third", "amount": 30000, "sequence": 3,
        })

        # 刪除 seq=2
        await ms.delete(m2["id"], client_user["id"])

        remaining = await ms.list_by_project(seed_project["id"])
        assert len(remaining) == 2
        assert remaining[0]["seq"] == 1
        assert remaining[1]["seq"] == 2  # 重排後 M3 變 seq=2

    @pytest.mark.asyncio
    async def test_list_milestones_sorted(self, seed_project, client_user):
        """P5-05: 列出里程碑按 seq 排序"""
        from services import milestone as ms

        await ms.create(seed_project["id"], client_user["id"], {
            "title": "M1", "description": "first", "amount": 10000,
        })
        await ms.create(seed_project["id"], client_user["id"], {
            "title": "M2", "description": "second", "amount": 20000,
        })

        items = await ms.list_by_project(seed_project["id"])
        assert len(items) == 2
        assert items[0]["title"] == "M1"
        assert items[1]["title"] == "M2"
        assert items[0]["seq"] < items[1]["seq"]

    @pytest.mark.asyncio
    async def test_get_milestone_by_id(self, seed_project, client_user):
        """P5-06: 取得單一里程碑"""
        from services import milestone as ms

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "單一里程碑", "description": "測試取得", "amount": 5000,
        })

        fetched = await ms.get_by_id(created["id"])
        assert fetched["id"] == created["id"]
        assert fetched["title"] == "單一里程碑"


# ============================================================
# P5: Error Cases
# ============================================================

class TestMilestoneCRUDErrors:
    @pytest.mark.asyncio
    async def test_create_missing_title(self, seed_project, client_user):
        """P5-E01: 缺少 title"""
        from services import milestone as ms
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await ms.create(seed_project["id"], client_user["id"], {
                "title": "", "description": "test", "amount": 1000,
            })

    @pytest.mark.asyncio
    async def test_create_negative_amount(self, seed_project, client_user):
        """P5-E02: 負數金額"""
        from services import milestone as ms
        from core.errors import ValidationError

        with pytest.raises(ValidationError):
            await ms.create(seed_project["id"], client_user["id"], {
                "title": "Bad", "description": "test", "amount": -1000,
            })

    @pytest.mark.asyncio
    async def test_create_non_participant(self, seed_project):
        """P5-E03: 非參與者建立"""
        from services import milestone as ms
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await ms.create(seed_project["id"], "outsider_user", {
                "title": "Hack", "description": "test", "amount": 1000,
            })

    @pytest.mark.asyncio
    async def test_update_non_pending_raises(self, seed_project, client_user):
        """P5-E04: 修改非 pending 里程碑"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "Will Fund", "description": "test", "amount": 5000,
        })
        # 模擬入金 → funded
        await ms.handle_payment_authorized(created["id"], "NP_test")

        with pytest.raises(StateConflictError):
            await ms.update(created["id"], client_user["id"], {"title": "Cannot change"})

    @pytest.mark.asyncio
    async def test_delete_non_pending_raises(self, seed_project, client_user):
        """P5-E05: 刪除非 pending 里程碑"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(seed_project["id"], client_user["id"], {
            "title": "Will Fund", "description": "test", "amount": 5000,
        })
        await ms.handle_payment_authorized(created["id"], "NP_test")

        with pytest.raises(StateConflictError):
            await ms.delete(created["id"], client_user["id"])
