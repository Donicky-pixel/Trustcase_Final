"""
Phase 3 Tests - 業主審核與接受投標
測試報價狀態轉換: submitted → viewed → shortlisted → accepted/rejected
連動: Project 狀態 published → negotiating → active
"""
import pytest


@pytest.fixture
def published_project(client_user):
    """已發布的專案 (seeded into quote service)"""
    data = {
        "id": "proj_review_001",
        "client_id": client_user["id"],
        "freelancer_id": None,
        "status": "open",
        "title": "審核測試專案",
        "total_amount": None,
        "accepted_quote_id": None,
    }
    from services import quote
    quote._seed_project(data)
    return data


@pytest.fixture
async def submitted_quote(published_project, freelancer_user):
    """已提交的報價"""
    from services import quote
    return await quote.create(
        published_project["id"],
        freelancer_user["id"],
        {"amount": 80000, "duration_weeks": 4, "summary": "我有豐富的開發經驗可以完成此專案"}
    )


# ============================================================
# P3: Happy Path
# ============================================================

class TestQuoteReview:
    @pytest.mark.asyncio
    async def test_list_project_quotes(self, published_project, freelancer_user, freelancer_user_2, client_user):
        """P3-01: 列出所有報價"""
        from services import quote

        await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "第一位接案者的豐富開發經驗報價"}
        )
        await quote.create(
            published_project["id"],
            freelancer_user_2["id"],
            {"amount": 70000, "duration_weeks": 3, "summary": "第二位接案者的更便宜報價內容"}
        )

        all_quotes = await quote.get_project_quotes(published_project["id"])
        assert len(all_quotes) == 2

    @pytest.mark.asyncio
    async def test_view_quote(self, published_project, submitted_quote, client_user):
        """P3-02: 已讀報價 → viewed"""
        from services import quote

        result = await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "viewed"}
        )

        assert result["status"] == "viewed"
        assert result["viewed_at"] is not None

    @pytest.mark.asyncio
    async def test_shortlist_quote(self, published_project, submitted_quote, client_user):
        """P3-03: 加入候選清單 → shortlisted, Project → negotiating"""
        from services import quote

        result = await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "shortlisted"}
        )

        assert result["status"] == "shortlisted"

        # 驗證專案狀態連動
        project = quote._projects[published_project["id"]]
        assert project["status"] == "negotiating"

    @pytest.mark.asyncio
    async def test_multiple_shortlist(self, published_project, freelancer_user, freelancer_user_2, client_user):
        """P3-04: 多筆加入候選"""
        from services import quote

        q1 = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "第一位接案者的報價方案內容"}
        )
        q2 = await quote.create(
            published_project["id"],
            freelancer_user_2["id"],
            {"amount": 70000, "duration_weeks": 3, "summary": "第二位接案者的報價方案內容"}
        )

        await quote.update_status(published_project["id"], q1["id"], client_user["id"], {"status": "shortlisted"})
        await quote.update_status(published_project["id"], q2["id"], client_user["id"], {"status": "shortlisted"})

        project = quote._projects[published_project["id"]]
        assert project["status"] == "negotiating"

    @pytest.mark.asyncio
    async def test_accept_quote(self, published_project, submitted_quote, client_user, freelancer_user):
        """P3-05: 接受報價 → accepted, Project → active"""
        from services import quote

        result = await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        assert result["status"] == "accepted"

        # 驗證專案狀態連動
        project = quote._projects[published_project["id"]]
        assert project["status"] == "active"
        assert project["freelancer_id"] == freelancer_user["id"]
        assert project["total_amount"] == 80000
        assert project["accepted_quote_id"] == submitted_quote["id"]

    @pytest.mark.asyncio
    async def test_reject_quote_with_feedback(self, published_project, submitted_quote, client_user):
        """P3-06: 拒絕報價 (含原因)"""
        from services import quote

        result = await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "rejected", "feedback": "預算過高"}
        )

        assert result["status"] == "rejected"
        assert result["rejection_reason"] == "預算過高"

    @pytest.mark.asyncio
    async def test_direct_accept_skip_shortlist(self, published_project, submitted_quote, client_user):
        """P3-07: 直接接受 (跳過 shortlist)"""
        from services import quote

        result = await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        assert result["status"] == "accepted"
        project = quote._projects[published_project["id"]]
        assert project["status"] == "active"


# ============================================================
# P3: Error Cases
# ============================================================

class TestQuoteReviewErrors:
    @pytest.mark.asyncio
    async def test_freelancer_update_status(self, published_project, submitted_quote, freelancer_user):
        """P3-E01: Freelancer 審核報價"""
        from services import quote
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await quote.update_status(
                published_project["id"], submitted_quote["id"],
                freelancer_user["id"], {"status": "accepted"}
            )

    @pytest.mark.asyncio
    async def test_accept_rejected_quote(self, published_project, submitted_quote, client_user):
        """P3-E02: 接受已拒絕的報價"""
        from services import quote
        from core.errors import StateConflictError

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "rejected"}
        )

        with pytest.raises(StateConflictError):
            await quote.update_status(
                published_project["id"], submitted_quote["id"],
                client_user["id"], {"status": "accepted"}
            )

    @pytest.mark.asyncio
    async def test_accept_withdrawn_quote(self, published_project, submitted_quote, client_user, freelancer_user):
        """P3-E03: 接受已撤回的報價"""
        from services import quote
        from core.errors import StateConflictError

        await quote.withdraw(published_project["id"], submitted_quote["id"], freelancer_user["id"])

        with pytest.raises(StateConflictError):
            await quote.update_status(
                published_project["id"], submitted_quote["id"],
                client_user["id"], {"status": "accepted"}
            )

    @pytest.mark.asyncio
    async def test_double_accept(self, published_project, submitted_quote, client_user):
        """P3-E04: 重複接受"""
        from services import quote
        from core.errors import StateConflictError

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        with pytest.raises(StateConflictError):
            await quote.update_status(
                published_project["id"], submitted_quote["id"],
                client_user["id"], {"status": "accepted"}
            )

    @pytest.mark.asyncio
    async def test_nonexistent_quote(self, published_project, client_user):
        """P3-E05: 不存在的報價"""
        from services import quote
        from core.errors import NotFoundError

        with pytest.raises(NotFoundError):
            await quote.update_status(
                published_project["id"], "quote_nonexistent",
                client_user["id"], {"status": "accepted"}
            )


# ============================================================
# P3: 連動驗證 (Integration)
# ============================================================

class TestQuoteIntegration:
    @pytest.mark.asyncio
    async def test_accept_updates_project_status(self, published_project, submitted_quote, client_user):
        """P3-I01: 接受報價後專案狀態 → active"""
        from services import quote

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        project = quote._projects[published_project["id"]]
        assert project["status"] == "active"

    @pytest.mark.asyncio
    async def test_accept_updates_project_amount(self, published_project, submitted_quote, client_user):
        """P3-I02: 接受報價後專案金額"""
        from services import quote

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        project = quote._projects[published_project["id"]]
        assert project["total_amount"] == 80000

    @pytest.mark.asyncio
    async def test_accept_updates_freelancer_id(self, published_project, submitted_quote, client_user, freelancer_user):
        """P3-I03: 接受報價後 freelancer_id"""
        from services import quote

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        project = quote._projects[published_project["id"]]
        assert project["freelancer_id"] == freelancer_user["id"]

    @pytest.mark.asyncio
    async def test_accept_updates_accepted_quote_id(self, published_project, submitted_quote, client_user):
        """P3-I04: 接受報價後 accepted_quote_id"""
        from services import quote

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "accepted"}
        )

        project = quote._projects[published_project["id"]]
        assert project["accepted_quote_id"] == submitted_quote["id"]

    @pytest.mark.asyncio
    async def test_shortlist_updates_project_status(self, published_project, submitted_quote, client_user):
        """P3-I05: Shortlist 後專案狀態 → negotiating"""
        from services import quote

        await quote.update_status(
            published_project["id"], submitted_quote["id"],
            client_user["id"], {"status": "shortlisted"}
        )

        project = quote._projects[published_project["id"]]
        assert project["status"] == "negotiating"
