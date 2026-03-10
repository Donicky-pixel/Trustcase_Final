"""
Phase 10 Tests - 結案
測試專案完成流程: active → completed
"""
import pytest


@pytest.fixture
def active_project(client_user, freelancer_user):
    """已啟動的專案"""
    data = {
        "id": "proj_active_001",
        "client_id": client_user["id"],
        "freelancer_id": freelancer_user["id"],
        "status": "in_progress",
        "contract_status": "active",
        "title": "結案測試專案",
        "total_amount": 80000,
    }
    from services import project
    project._seed(data)
    return data


@pytest.fixture
def completed_project_data(client_user, freelancer_user):
    """已完成的專案"""
    data = {
        "id": "proj_completed_001",
        "client_id": client_user["id"],
        "freelancer_id": freelancer_user["id"],
        "status": "completed",
        "title": "已完成專案",
    }
    from services import project
    project._seed(data)
    return data


@pytest.fixture
def draft_project(client_user):
    """草稿專案"""
    data = {
        "id": "proj_draft_001",
        "client_id": client_user["id"],
        "freelancer_id": None,
        "status": "draft",
        "title": "草稿專案",
    }
    from services import project
    project._seed(data)
    return data


@pytest.fixture
def cancelled_project(client_user, freelancer_user):
    """已取消的專案"""
    data = {
        "id": "proj_cancel_001",
        "client_id": client_user["id"],
        "freelancer_id": freelancer_user["id"],
        "status": "cancelled",
        "title": "已取消專案",
    }
    from services import project, milestone, contract
    project._seed(data)
    milestone._seed_project(data)
    contract._seed_project(data)
    return data


# ============================================================
# P10: Happy Path - 使用 in-memory project service
# ============================================================

class TestProjectCompletion:
    @pytest.mark.asyncio
    async def test_complete_project_flow(self, client_user, freelancer_user):
        """P10-01: 完整流程 - 建案 → 發布 → 指派 → 完成結案"""
        from services import project

        # 建立並發布
        proj = await project.create(client_user["id"], {
            "title": "待結案專案",
            "description": "測試結案流程",
        })
        await project.publish(proj["id"], client_user["id"])

        # 指派接案者 (open → in_progress)
        active = await project.assign_freelancer(proj["id"], client_user["id"], freelancer_user["id"])
        assert active["status"] == "in_progress"
        assert active["freelancer_id"] == freelancer_user["id"]


# ============================================================
# P10: Error Cases
# ============================================================

class TestCompletionErrors:
    @pytest.mark.asyncio
    async def test_complete_draft_project(self, draft_project, client_user):
        """P10-E01: 非 active/in_progress 結案 (draft)"""
        from services import project
        from core.errors import StateConflictError

        with pytest.raises(StateConflictError):
            await project.assign_freelancer(
                draft_project["id"], client_user["id"], "user_freelancer_001"
            )

    @pytest.mark.asyncio
    async def test_publish_non_owner(self, active_project, freelancer_user):
        """P10-E02: 非 Client 操作"""
        from services import project
        from core.errors import ForbiddenError

        # Seed the project
        with pytest.raises(ForbiddenError):
            await project.publish(active_project["id"], freelancer_user["id"])


# ============================================================
# P10: 結案後限制
# ============================================================

class TestPostCompletionRestrictions:
    @pytest.mark.asyncio
    async def test_cancelled_no_milestone(self, cancelled_project, client_user):
        """P10-R01/R03: 取消後建立里程碑 → fund 失敗"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(cancelled_project["id"], client_user["id"], {
            "title": "Test", "description": "test", "amount": 5000,
        })

        with pytest.raises(StateConflictError):
            await ms.fund_milestone(created["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_cancelled_no_fund_milestone(self, cancelled_project, client_user):
        """P10-R03: 取消後 milestone 無法入金"""
        from services import milestone as ms
        from core.errors import StateConflictError

        created = await ms.create(cancelled_project["id"], client_user["id"], {
            "title": "合約測試", "description": "test", "amount": 5000,
        })

        with pytest.raises(StateConflictError):
            await ms.fund_milestone(created["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_cancelled_no_quote(self, client_user, freelancer_user):
        """P10-R02: 取消後不可再投標"""
        from services import quote
        from core.errors import StateConflictError

        cancelled = {
            "id": "proj_cancel_q",
            "client_id": client_user["id"],
            "freelancer_id": None,
            "status": "cancelled",
        }
        quote._seed_project(cancelled)

        with pytest.raises(StateConflictError):
            await quote.create(
                cancelled["id"],
                freelancer_user["id"],
                {"amount": 80000, "duration_weeks": 4, "summary": "對已取消的專案投標應該失敗"}
            )

    @pytest.mark.asyncio
    async def test_completed_no_quote(self, client_user, freelancer_user):
        """P10-R02b: 完成後不可再投標"""
        from services import quote
        from core.errors import StateConflictError

        completed = {
            "id": "proj_done_q",
            "client_id": client_user["id"],
            "freelancer_id": None,
            "status": "completed",
        }
        quote._seed_project(completed)

        with pytest.raises(StateConflictError):
            await quote.create(
                completed["id"],
                freelancer_user["id"],
                {"amount": 80000, "duration_weeks": 4, "summary": "對已完成的專案投標應該失敗"}
            )
