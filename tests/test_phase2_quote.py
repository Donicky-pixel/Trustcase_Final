"""
Phase 2 Tests - 接案者投標 (Quote)
測試報價提交、查看、撤回
"""
import pytest


@pytest.fixture
def published_project(client_user):
    """已發布的專案"""
    data = {
        "id": "proj_pub_001",
        "client_id": client_user["id"],
        "freelancer_id": None,
        "status": "open",
        "title": "測試專案",
        "total_amount": None,
    }
    from services import quote
    quote._seed_project(data)
    return data


# ============================================================
# P2: Happy Path
# ============================================================

class TestQuoteSubmit:
    @pytest.mark.asyncio
    async def test_submit_quote(self, published_project, freelancer_user):
        """P2-01: 提交報價"""
        from services import quote

        result = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "我有3年經驗，可以完成此專案"}
        )

        assert result["id"].startswith("quote_")
        assert result["status"] == "submitted"
        assert result["full_project_amount"] == 80000
        assert result["full_project_duration_days"] == 28
        assert result["cover_letter"] == "我有3年經驗，可以完成此專案"

    @pytest.mark.asyncio
    async def test_get_my_quotes(self, published_project, freelancer_user):
        """P2-02: 查看我的報價"""
        from services import quote

        await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "我有豐富的開發經驗可以完成此專案"}
        )

        result = await quote.get_my_quotes(freelancer_user["id"])
        assert len(result) == 1
        assert result[0]["project_id"] == published_project["id"]

    @pytest.mark.asyncio
    async def test_get_my_quote_for_project(self, published_project, freelancer_user):
        """P2-03: 查看特定專案的我的報價"""
        from services import quote

        created = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "我有豐富的開發經驗可以完成此專案"}
        )

        result = await quote.get_my_quote(published_project["id"], freelancer_user["id"])
        assert result is not None
        assert result["id"] == created["id"]

    @pytest.mark.asyncio
    async def test_multiple_freelancers_bid(self, published_project, freelancer_user, freelancer_user_2):
        """P2-04: 多人投標"""
        from services import quote

        q1 = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "第一位接案者的報價，我有經驗"}
        )
        q2 = await quote.create(
            published_project["id"],
            freelancer_user_2["id"],
            {"amount": 70000, "duration_weeks": 3, "summary": "第二位接案者的報價，我更便宜"}
        )

        all_quotes = await quote.get_project_quotes(published_project["id"])
        assert len(all_quotes) == 2

    @pytest.mark.asyncio
    async def test_withdraw_quote(self, published_project, freelancer_user):
        """P2-05: 撤回報價"""
        from services import quote

        q = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "提交後準備撤回的報價內容"}
        )

        withdrawn = await quote.withdraw(published_project["id"], q["id"], freelancer_user["id"])
        assert withdrawn["status"] == "withdrawn"


# ============================================================
# P2: Error Cases
# ============================================================

class TestQuoteErrors:
    @pytest.mark.asyncio
    async def test_client_submit_own_project(self, published_project, client_user):
        """P2-E01: Client 對自己的專案投標"""
        from services import quote
        from core.errors import ForbiddenError

        with pytest.raises(ForbiddenError):
            await quote.create(
                published_project["id"],
                client_user["id"],
                {"amount": 80000, "duration_weeks": 4, "summary": "業主不能投標自己的專案呀"}
            )

    @pytest.mark.asyncio
    async def test_duplicate_quote(self, published_project, freelancer_user):
        """P2-E02: 重複投標"""
        from services import quote
        from core.errors import StateConflictError

        await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "我有豐富的開發經驗可以完成此專案"}
        )

        with pytest.raises(StateConflictError):
            await quote.create(
                published_project["id"],
                freelancer_user["id"],
                {"amount": 70000, "duration_weeks": 3, "summary": "嘗試重複投標的報價內容呀"}
            )

    @pytest.mark.asyncio
    async def test_summary_too_short(self, published_project, freelancer_user):
        """P2-E03: summary 太短"""
        from services import quote
        from core.errors import ValidationError

        with pytest.raises(ValidationError):
            await quote.create(
                published_project["id"],
                freelancer_user["id"],
                {"amount": 80000, "duration_weeks": 4, "summary": "太短了"}
            )

    @pytest.mark.asyncio
    async def test_amount_zero(self, published_project, freelancer_user):
        """P2-E04: amount ≤ 0"""
        from services import quote
        from core.errors import ValidationError

        with pytest.raises(ValidationError):
            await quote.create(
                published_project["id"],
                freelancer_user["id"],
                {"amount": 0, "duration_weeks": 4, "summary": "金額為零的報價不應被接受"}
            )

    @pytest.mark.asyncio
    async def test_duration_zero(self, published_project, freelancer_user):
        """P2-E05: duration_weeks ≤ 0"""
        from services import quote
        from core.errors import ValidationError

        with pytest.raises(ValidationError):
            await quote.create(
                published_project["id"],
                freelancer_user["id"],
                {"amount": 80000, "duration_weeks": 0, "summary": "工期為零的報價不應被接受"}
            )

    @pytest.mark.asyncio
    async def test_withdraw_accepted_quote(self, published_project, freelancer_user, client_user):
        """P2-E06: 撤回已被接受的報價"""
        from services import quote
        from core.errors import StateConflictError

        q = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "這個報價會被接受後嘗試撤回"}
        )
        await quote.update_status(
            published_project["id"], q["id"],
            client_user["id"], {"status": "accepted"}
        )

        with pytest.raises(StateConflictError):
            await quote.withdraw(published_project["id"], q["id"], freelancer_user["id"])

    @pytest.mark.asyncio
    async def test_withdraw_others_quote(self, published_project, freelancer_user, freelancer_user_2):
        """P2-E07: 非擁有者撤回"""
        from services import quote
        from core.errors import ForbiddenError

        q = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "這是別人的報價不能被他人撤回"}
        )

        with pytest.raises(ForbiddenError):
            await quote.withdraw(published_project["id"], q["id"], freelancer_user_2["id"])

    @pytest.mark.asyncio
    async def test_quote_on_nonexistent_project(self, freelancer_user):
        """P2-E08: 不存在的專案投標"""
        from services import quote
        from core.errors import NotFoundError

        with pytest.raises(NotFoundError):
            await quote.create(
                "proj_nonexistent",
                freelancer_user["id"],
                {"amount": 80000, "duration_weeks": 4, "summary": "對不存在的專案投標應該失敗"}
            )


# ============================================================
# P2: 邊界條件
# ============================================================

class TestQuoteBoundary:
    @pytest.mark.asyncio
    async def test_summary_exactly_10_chars(self, published_project, freelancer_user):
        """P2-B01: summary 剛好 10 字"""
        from services import quote

        result = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 4, "summary": "1234567890"}
        )
        assert result["status"] == "submitted"

    @pytest.mark.asyncio
    async def test_large_amount(self, published_project, freelancer_user):
        """P2-B02: 極大金額"""
        from services import quote

        result = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 99999999.99, "duration_weeks": 4, "summary": "極大金額的報價應該也能成功建立"}
        )
        assert result["full_project_amount"] == 99999999.99

    @pytest.mark.asyncio
    async def test_min_duration(self, published_project, freelancer_user):
        """P2-B03: duration_weeks=1 (最小)"""
        from services import quote

        result = await quote.create(
            published_project["id"],
            freelancer_user["id"],
            {"amount": 80000, "duration_weeks": 1, "summary": "最短工期一週的報價內容"}
        )
        assert result["full_project_duration_days"] == 7
