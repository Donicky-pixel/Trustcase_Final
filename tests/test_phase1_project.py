"""
Phase 1 Tests - 業主發案
測試專案建立、發布、修改、刪除、列表
"""
import pytest


# ============================================================
# P1: Happy Path
# ============================================================

class TestProjectCreate:
    @pytest.mark.asyncio
    async def test_create_draft_project(self, client_user):
        """P1-01: 建立草稿專案"""
        from services import project

        result = await project.create(client_user["id"], {
            "title": "電商網站開發",
            "description": "需要一個完整的電商網站",
            "budget_min": 50000,
            "budget_max": 100000,
        })

        assert result["id"].startswith("proj_")
        assert result["status"] == "draft"
        assert result["client_id"] == client_user["id"]
        assert result["title"] == "電商網站開發"
        assert result["budget_min"] == 50000
        assert result["budget_max"] == 100000

    @pytest.mark.asyncio
    async def test_create_project_with_tech_stack(self, client_user):
        """P1-02: 建立含技能標籤的專案"""
        from services import project

        result = await project.create(client_user["id"], {
            "title": "React 前端專案",
            "description": "使用 React 開發前端",
            "tech_stack": ["React", "Python"],
        })

        assert result["tech_stack"] == ["React", "Python"]

    @pytest.mark.asyncio
    async def test_publish_project(self, client_user):
        """P1-05: 發布專案 draft → published(open)"""
        from services import project

        proj = await project.create(client_user["id"], {
            "title": "發布測試",
            "description": "測試發布功能",
        })
        assert proj["status"] == "draft"

        published = await project.publish(proj["id"], client_user["id"])
        assert published["status"] == "open"
        assert published["published_at"] is not None

    @pytest.mark.asyncio
    async def test_get_project_by_id(self, client_user):
        """P1-06: 取得專案詳情"""
        from services import project

        proj = await project.create(client_user["id"], {
            "title": "取得測試",
            "description": "測試取得專案",
        })

        result = await project.get_by_id(proj["id"], client_user["id"])
        assert result["id"] == proj["id"]
        assert result["title"] == "取得測試"

    @pytest.mark.asyncio
    async def test_list_projects(self, client_user):
        """P1-08: 列出專案"""
        from services import project

        for i in range(3):
            p = await project.create(client_user["id"], {
                "title": f"專案 {i+1}",
                "description": f"描述 {i+1}",
            })
            await project.publish(p["id"], client_user["id"])

        result = await project.list_projects(client_user["id"], status="open")
        assert len(result["data"]) == 3

    @pytest.mark.asyncio
    async def test_list_projects_pagination(self, client_user):
        """P1-08: 列出專案 (分頁)"""
        from services import project

        for i in range(5):
            p = await project.create(client_user["id"], {
                "title": f"專案 {i+1}",
                "description": f"描述 {i+1}",
            })
            await project.publish(p["id"], client_user["id"])

        result = await project.list_projects(client_user["id"], status="open", limit=3)
        assert len(result["data"]) == 3
        assert result["has_more"] is True
        assert result["next_cursor"] is not None


# ============================================================
# P1: Error Cases
# ============================================================

class TestProjectErrors:
    @pytest.mark.asyncio
    async def test_missing_title(self, client_user):
        """P1-E01: 缺少標題"""
        from services import project
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await project.create(client_user["id"], {
                "description": "沒有標題的專案",
            })

    @pytest.mark.asyncio
    async def test_missing_description(self, client_user):
        """P1-E01b: 缺少描述"""
        from services import project
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await project.create(client_user["id"], {
                "title": "有標題沒描述",
            })

    @pytest.mark.asyncio
    async def test_duplicate_publish(self, client_user):
        """P1-E03: 重複發布"""
        from services import project
        from core.errors import StateConflictError

        proj = await project.create(client_user["id"], {
            "title": "重複發布",
            "description": "測試重複發布",
        })
        await project.publish(proj["id"], client_user["id"])

        with pytest.raises(StateConflictError):
            await project.publish(proj["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_publish_not_owner(self, client_user, freelancer_user):
        """P1-E02: 非擁有者發布"""
        from services import project
        from core.errors import ForbiddenError

        proj = await project.create(client_user["id"], {
            "title": "別人的專案",
            "description": "非擁有者嘗試發布",
        })

        with pytest.raises(ForbiddenError):
            await project.publish(proj["id"], freelancer_user["id"])

    @pytest.mark.asyncio
    async def test_not_found_project(self, client_user):
        """P1-E06: 不存在的專案"""
        from services import project
        from core.errors import NotFoundError

        with pytest.raises(NotFoundError):
            await project.get_by_id("proj_nonexistent", client_user["id"])

    @pytest.mark.asyncio
    async def test_assign_non_open_project(self, client_user, freelancer_user):
        """P1-E04: 非 open 專案指派"""
        from services import project
        from core.errors import StateConflictError

        proj = await project.create(client_user["id"], {
            "title": "草稿專案",
            "description": "未發布就嘗試指派",
        })

        with pytest.raises(StateConflictError):
            await project.assign_freelancer(proj["id"], client_user["id"], freelancer_user["id"])
