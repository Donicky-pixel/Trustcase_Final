"""
Batch 1 Tests - SpecService
測試 generate / chat / estimate / confirm (Mock 模式)
"""
import pytest


# ============================================================
# T1-1: generate — 基本生成
# ============================================================

class TestSpecGenerate:
    @pytest.mark.asyncio
    async def test_generate_returns_user_stories(self, client_user):
        """生成結果必須包含 user_stories, total_estimated_hours, budget_range"""
        from services import spec

        result = await spec.generate("standalone", client_user["id"], {
            "description": "我想做一個電商平台，需要商品列表、購物車、結帳功能，支援信用卡付款"
        })

        assert result["id"].startswith("spec_")
        assert result["status"] == "draft"
        assert result["version"] == 1

        sj = result["spec_json"]
        assert "user_stories" in sj
        assert len(sj["user_stories"]) >= 1
        assert "total_estimated_hours" in sj
        assert "suggested_budget_range" in sj

    @pytest.mark.asyncio
    async def test_generate_each_story_has_ac(self, client_user):
        """每個 User Story 必須有 acceptance_criteria"""
        from services import spec

        result = await spec.generate("standalone", client_user["id"], {
            "description": "電商平台含會員系統、商品管理、購物車、結帳模組，支援多種付款方式"
        })

        for story in result["spec_json"]["user_stories"]:
            assert "id" in story
            assert "title" in story
            assert "acceptance_criteria" in story
            assert len(story["acceptance_criteria"]) >= 1
            assert "estimated_hours" in story
            assert story["estimated_hours"] > 0

    @pytest.mark.asyncio
    async def test_generate_content_hash_sha256(self, client_user):
        """content_hash 必須是 sha256 開頭"""
        from services import spec

        result = await spec.generate("standalone", client_user["id"], {
            "description": "一個簡單的部落格系統，需要發文、留言、標籤功能"
        })

        assert result["content_hash"].startswith("sha256:")
        assert len(result["content_hash"]) == 71  # sha256: + 64 hex chars

    @pytest.mark.asyncio
    async def test_generate_empty_description_raises(self, client_user):
        """空描述應該拋出 MissingParameterError"""
        from services import spec
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await spec.generate("standalone", client_user["id"], {
                "description": ""
            })

    @pytest.mark.asyncio
    async def test_generate_version_increments(self, client_user):
        """同一 project 多次生成，version 應該遞增"""
        from services import spec

        r1 = await spec.generate("proj_A", client_user["id"], {
            "description": "第一次生成：基礎電商平台"
        })
        r2 = await spec.generate("proj_A", client_user["id"], {
            "description": "第二次生成：加上 AI 推薦功能的進階電商平台"
        })

        assert r1["version"] == 1
        assert r2["version"] == 2

    @pytest.mark.asyncio
    async def test_generate_with_budget_range(self, client_user):
        """帶 budget_range 時不應覆蓋"""
        from services import spec

        result = await spec.generate("standalone", client_user["id"], {
            "description": "電商平台",
            "budget_range": {"min": 5000, "max": 10000},
        })

        assert result["spec_json"]["suggested_budget_range"]["min"] == 5000

    @pytest.mark.asyncio
    async def test_generate_forbidden_for_non_owner(self, freelancer_user):
        """非 project owner 不能生成 spec"""
        from services import spec
        from core.errors import ForbiddenError

        spec._seed_project({
            "id": "proj_locked",
            "client_id": "someone_else",
        })

        with pytest.raises(ForbiddenError):
            await spec.generate("proj_locked", freelancer_user["id"], {
                "description": "試圖偷改別人的規格書"
            })


# ============================================================
# T1-2: confirm
# ============================================================

class TestSpecConfirm:
    @pytest.mark.asyncio
    async def test_confirm_changes_status(self, client_user):
        """confirm 後 status 應該從 draft → confirmed"""
        from services import spec

        gen = await spec.generate("standalone", client_user["id"], {
            "description": "確認用的規格書"
        })

        confirmed = await spec.confirm(gen["id"], client_user["id"])
        assert confirmed["status"] == "confirmed"
        assert confirmed["confirmed_at"] is not None

    @pytest.mark.asyncio
    async def test_confirm_already_confirmed_raises(self, client_user):
        """已 confirmed 的 spec 不能再 confirm"""
        from services import spec
        from core.errors import StateConflictError

        gen = await spec.generate("standalone", client_user["id"], {
            "description": "只能確認一次的規格書"
        })
        await spec.confirm(gen["id"], client_user["id"])

        with pytest.raises(StateConflictError):
            await spec.confirm(gen["id"], client_user["id"])

    @pytest.mark.asyncio
    async def test_confirm_not_found_raises(self, client_user):
        """不存在的 spec_id 應該 404"""
        from services import spec
        from core.errors import NotFoundError

        with pytest.raises(NotFoundError):
            await spec.confirm("spec_nonexistent", client_user["id"])


# ============================================================
# T1-3: chat — 需求對話
# ============================================================

class TestSpecChat:
    @pytest.mark.asyncio
    async def test_chat_returns_reply_and_suggestions(self, client_user):
        """chat 回傳必須有 reply 和 suggestions"""
        from services import spec

        result = await spec.chat(client_user["id"], {
            "message": "我想做一個有會員登入功能的網站"
        })

        assert "reply" in result
        assert "suggestions" in result
        assert len(result["reply"]) > 0
        assert isinstance(result["suggestions"], list)

    @pytest.mark.asyncio
    async def test_chat_empty_message_raises(self, client_user):
        """空訊息應該拋錯"""
        from services import spec
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await spec.chat(client_user["id"], {"message": ""})

    @pytest.mark.asyncio
    async def test_chat_keyword_login(self, client_user):
        """提到登入相關關鍵字，回覆應該跟認證有關"""
        from services import spec

        result = await spec.chat(client_user["id"], {
            "message": "我需要使用者登入功能"
        })

        assert "認證" in result["reply"] or "登入" in result["reply"]

    @pytest.mark.asyncio
    async def test_chat_keyword_payment(self, client_user):
        """提到付款關鍵字，回覆應該跟金流有關"""
        from services import spec

        result = await spec.chat(client_user["id"], {
            "message": "我需要付款功能"
        })

        assert "付款" in result["reply"] or "金流" in result["reply"]


# ============================================================
# T1-4: estimate — 報價估算
# ============================================================

class TestSpecEstimate:
    @pytest.mark.asyncio
    async def test_estimate_from_description(self, client_user):
        """用描述估算，confidence 應該 ≤ 0.6"""
        from services import spec

        result = await spec.estimate(client_user["id"], {
            "description": "一個含購物車的電商網站"
        })

        assert "hours_min" in result
        assert "hours_max" in result
        assert "budget_min" in result
        assert "budget_max" in result
        assert result["hours_min"] <= result["hours_max"]
        assert result["budget_min"] <= result["budget_max"]
        assert result["confidence"] <= 0.6

    @pytest.mark.asyncio
    async def test_estimate_from_spec_id(self, client_user):
        """用 spec_id 估算，confidence 應該 ≥ 0.7"""
        from services import spec

        gen = await spec.generate("standalone", client_user["id"], {
            "description": "電商平台，需要商品管理、購物車、結帳"
        })

        result = await spec.estimate(client_user["id"], {
            "spec_id": gen["id"]
        })

        assert result["confidence"] >= 0.7
        assert len(result["breakdown"]) > 0

    @pytest.mark.asyncio
    async def test_estimate_complexity_high(self, client_user):
        """complexity=high 應該讓時數更多"""
        from services import spec

        medium = await spec.estimate(client_user["id"], {
            "description": "電商", "complexity": "medium"
        })
        high = await spec.estimate(client_user["id"], {
            "description": "電商", "complexity": "high"
        })

        assert high["hours_max"] > medium["hours_max"]

    @pytest.mark.asyncio
    async def test_estimate_no_input_raises(self, client_user):
        """沒 spec_id 也沒 description 應該拋錯"""
        from services import spec
        from core.errors import MissingParameterError

        with pytest.raises(MissingParameterError):
            await spec.estimate(client_user["id"], {})


# ============================================================
# T1-5: 查詢
# ============================================================

class TestSpecQuery:
    @pytest.mark.asyncio
    async def test_get_by_id(self, client_user):
        from services import spec

        gen = await spec.generate("standalone", client_user["id"], {
            "description": "測試查詢用的規格書"
        })
        found = await spec.get_by_id(gen["id"])
        assert found is not None
        assert found["id"] == gen["id"]

    @pytest.mark.asyncio
    async def test_get_by_project_sorted(self, client_user):
        from services import spec

        await spec.generate("proj_X", client_user["id"], {"description": "第一版規格書"})
        await spec.generate("proj_X", client_user["id"], {"description": "第二版規格書"})

        items = await spec.get_by_project("proj_X")
        assert len(items) == 2
        assert items[0]["version"] > items[1]["version"]  # 最新的在前
