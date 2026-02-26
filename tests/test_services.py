# ============================================================
# TrustCase API - 整合測試
# ============================================================

import pytest
from tests.conftest import auth_headers, CLIENT_ID, FREELANCER_ID

from trustcase_api.services import (
    audit, project, milestone, spec, contract, intake, newebpay,
)


# ══════════════════════════════════════════════════════════════
# ProjectService
# ══════════════════════════════════════════════════════════════

class TestProjectService:
    @pytest.mark.asyncio
    async def test_create_project(self):
        p = await project.create(CLIENT_ID, {"title": "電商網站", "description": "做一個電商"})
        assert p["id"].startswith("proj_")
        assert p["status"] == "draft"
        assert p["client_id"] == CLIENT_ID

    @pytest.mark.asyncio
    async def test_create_missing_title(self):
        with pytest.raises(Exception, match="title"):
            await project.create(CLIENT_ID, {"title": "", "description": "test"})

    @pytest.mark.asyncio
    async def test_publish(self):
        p = await project.create(CLIENT_ID, {"title": "Test", "description": "Test"})
        published = await project.publish(p["id"], CLIENT_ID)
        assert published["status"] == "open"
        assert published["published_at"] is not None

    @pytest.mark.asyncio
    async def test_publish_wrong_user(self):
        p = await project.create(CLIENT_ID, {"title": "Test", "description": "Test"})
        with pytest.raises(Exception, match="client"):
            await project.publish(p["id"], FREELANCER_ID)

    @pytest.mark.asyncio
    async def test_publish_not_draft(self):
        p = await project.create(CLIENT_ID, {"title": "Test", "description": "Test"})
        await project.publish(p["id"], CLIENT_ID)
        with pytest.raises(Exception, match="open"):
            await project.publish(p["id"], CLIENT_ID)


# ══════════════════════════════════════════════════════════════
# MilestoneService
# ══════════════════════════════════════════════════════════════

class TestMilestoneService:
    def _seed(self):
        milestone._seed_project({
            "id": "proj_test",
            "client_id": CLIENT_ID,
            "freelancer_id": FREELANCER_ID,
            "status": "in_progress",
            "contract_status": "active",
        })

    @pytest.mark.asyncio
    async def test_create_milestone(self):
        self._seed()
        ms = await milestone.create("proj_test", CLIENT_ID, {
            "title": "前端開發", "description": "首頁", "amount": 1000,
        })
        assert ms["id"].startswith("mile_")
        assert ms["status"] == "pending"
        assert ms["amount"] == 1000

    @pytest.mark.asyncio
    async def test_full_flow_fund_submit_approve(self):
        """完整流程: pending → funded → submitted → approved"""
        self._seed()

        # 建立里程碑
        ms = await milestone.create("proj_test", CLIENT_ID, {
            "title": "前端", "description": "首頁", "amount": 5000,
            "checklist": ["RWD 響應式設計", "SEO meta 設定"],
        })
        assert ms["status"] == "pending"

        # 入金 (藍新授權)
        payment = await milestone.fund_milestone(ms["id"], CLIENT_ID)
        assert payment["payment_id"].startswith("pay_")

        # 模擬藍新 callback
        newebpay_payment = await newebpay.get_by_milestone(ms["id"])
        await newebpay.handle_notify({
            "MerchantOrderNo": newebpay_payment["order_no"],
            "Status": "SUCCESS",
            "TradeNo": "NP_test_001",
        })
        await milestone.handle_payment_authorized(ms["id"], "NP_test_001")

        ms = await milestone.get_by_id(ms["id"])
        assert ms["status"] == "funded"

        # 接案者提交
        ms = await milestone.submit_delivery(ms["id"], FREELANCER_ID, {
            "file_url": "https://s3.example.com/delivery.zip",
            "file_name": "delivery.zip",
            "file_size": 1024000,
            "content_hash": "sha256:abc123",
            "description": "完成首頁開發",
        })
        assert ms["status"] == "submitted"

        # 業主勾選 checklist
        await milestone.update_checklist(ms["id"], CLIENT_ID, 0, True)
        result = await milestone.update_checklist(ms["id"], CLIENT_ID, 1, True)
        assert result["status_light"] == "green"

        # 業主驗收 (藍新請款)
        ms = await milestone.approve_milestone(ms["id"], CLIENT_ID)
        assert ms["status"] == "approved"

        # 驗證審計日誌
        logs = audit._get_all()
        actions = [l["action"] for l in logs]
        assert "milestone_created" in actions
        assert "checkout_initiated" in actions
        assert "milestone_funded" in actions
        assert "delivery_submitted" in actions
        assert "checklist_updated" in actions
        assert "milestone_approved" in actions
        assert "payment_captured" in actions

    @pytest.mark.asyncio
    async def test_approve_requires_green_light(self):
        """checklist 未全勾 → 不能 approve"""
        self._seed()
        ms = await milestone.create("proj_test", CLIENT_ID, {
            "title": "Test", "description": "Test", "amount": 1000,
            "checklist": ["Item 1", "Item 2"],
        })
        # 手動推進到 submitted
        ms["status"] = "funded"
        await milestone.submit_delivery(ms["id"], FREELANCER_ID, {
            "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "sha256:x",
        })
        # 只勾一個
        await milestone.update_checklist(ms["id"], CLIENT_ID, 0, True)

        with pytest.raises(Exception, match="checklist"):
            await milestone.approve_milestone(ms["id"], CLIENT_ID)

    @pytest.mark.asyncio
    async def test_revision_resets_to_funded(self):
        self._seed()
        ms = await milestone.create("proj_test", CLIENT_ID, {
            "title": "Test", "description": "Test", "amount": 1000,
        })
        ms["status"] = "funded"
        await milestone.submit_delivery(ms["id"], FREELANCER_ID, {
            "file_url": "x", "file_name": "x", "file_size": 1, "content_hash": "sha256:x",
        })
        revised = await milestone.request_revision(ms["id"], CLIENT_ID, "需要修改首頁")
        assert revised["status"] == "funded"
        assert revised["delivery"] is None


# ══════════════════════════════════════════════════════════════
# SpecService
# ══════════════════════════════════════════════════════════════

class TestSpecService:
    @pytest.mark.asyncio
    async def test_generate_spec(self):
        s = await spec.generate("proj_test", CLIENT_ID, {"description": "電商網站，含購物車、會員系統"})
        assert s["id"].startswith("spec_")
        assert s["status"] == "draft"
        assert len(s["spec_json"]["user_stories"]) >= 1
        assert s["content_hash"].startswith("sha256:")

    @pytest.mark.asyncio
    async def test_confirm_spec(self):
        s = await spec.generate("proj_test", CLIENT_ID, {"description": "Test project"})
        confirmed = await spec.confirm(s["id"], CLIENT_ID)
        assert confirmed["status"] == "confirmed"
        assert confirmed["confirmed_at"] is not None

    @pytest.mark.asyncio
    async def test_missing_description(self):
        with pytest.raises(Exception, match="description"):
            await spec.generate("proj_test", CLIENT_ID, {"description": ""})

    @pytest.mark.asyncio
    async def test_chat(self):
        result = await spec.chat(CLIENT_ID, {"message": "我需要登入功能"})
        assert "reply" in result
        assert len(result["suggestions"]) > 0

    @pytest.mark.asyncio
    async def test_estimate_from_spec(self):
        s = await spec.generate("proj_test", CLIENT_ID, {"description": "Test"})
        est = await spec.estimate(CLIENT_ID, {"spec_id": s["id"]})
        assert est["hours_min"] > 0
        assert est["budget_min"] > 0
        assert est["confidence"] == 0.8


# ══════════════════════════════════════════════════════════════
# ContractService
# ══════════════════════════════════════════════════════════════

class TestContractService:
    def _seed(self):
        contract._seed_project({
            "id": "proj_test",
            "client_id": CLIENT_ID,
            "freelancer_id": FREELANCER_ID,
        })

    @pytest.mark.asyncio
    async def test_generate_and_sign(self):
        self._seed()
        c = await contract.generate("proj_test", CLIENT_ID)
        assert c["status"] == "draft"

        # 業主簽
        c = await contract.sign(c["id"], CLIENT_ID, True)
        assert c["status"] == "pending"

        # 接案者簽
        c = await contract.sign(c["id"], FREELANCER_ID, True)
        assert c["status"] == "active"

    @pytest.mark.asyncio
    async def test_cannot_sign_without_agree(self):
        self._seed()
        c = await contract.generate("proj_test", CLIENT_ID)
        with pytest.raises(Exception, match="agree"):
            await contract.sign(c["id"], CLIENT_ID, False)


# ══════════════════════════════════════════════════════════════
# IntakeService
# ══════════════════════════════════════════════════════════════

class TestIntakeService:
    @pytest.mark.asyncio
    async def test_ecommerce_template(self):
        result = await intake.analyze(CLIENT_ID, {"input": "我想開發一個電商網站"})
        assert result["project_name"] == "全方位電商平台"
        assert result["project_type"] == "web"
        assert result["model"] == "trustcase-intake-v0-template"
        assert len(result["user_stories"]) >= 3
        total_pct = sum(m["percentage"] for m in result["suggested_milestones"])
        assert total_pct == 100

    @pytest.mark.asyncio
    async def test_chatbot_template(self):
        result = await intake.analyze(CLIENT_ID, {"input": "我想要一個 AI 客服聊天機器人"})
        assert result["project_name"] == "AI 智能客服系統"
        assert result["project_type"] == "ai"

    @pytest.mark.asyncio
    async def test_generic_fallback(self):
        result = await intake.analyze(CLIENT_ID, {"input": "做一個很酷的東西"})
        assert result["project_type"] == "other"
        assert result["model"] == "trustcase-intake-v0-generic"

    @pytest.mark.asyncio
    async def test_empty_input_rejected(self):
        with pytest.raises(Exception, match="input"):
            await intake.analyze(CLIENT_ID, {"input": ""})

    @pytest.mark.asyncio
    async def test_content_hash_deterministic(self):
        r1 = await intake.analyze(CLIENT_ID, {"input": "我想做電商"})
        intake._clear()
        r2 = await intake.analyze(CLIENT_ID, {"input": "我想做電商"})
        assert r1["content_hash"] == r2["content_hash"]


# ══════════════════════════════════════════════════════════════
# NewebPay Service
# ══════════════════════════════════════════════════════════════

class TestNewebPayService:
    @pytest.mark.asyncio
    async def test_create_and_authorize(self):
        payment = await newebpay.create_payment("mile_test", 5000, "測試付款")
        assert payment["payment_id"].startswith("pay_")
        assert payment["amount"] == 5000

        # 模擬授權成功
        result = await newebpay.handle_notify({
            "MerchantOrderNo": payment["order_no"],
            "Status": "SUCCESS",
            "TradeNo": "NP_123",
        })
        assert result["payment_status"] == "authorized"

    @pytest.mark.asyncio
    async def test_capture_after_authorize(self):
        payment = await newebpay.create_payment("mile_test", 3000, "測試")
        await newebpay.handle_notify({
            "MerchantOrderNo": payment["order_no"],
            "Status": "SUCCESS",
        })

        capture = await newebpay.capture_payment(payment["payment_id"])
        assert capture["status"] == "success"
        assert capture["amount"] == 3000

    @pytest.mark.asyncio
    async def test_cannot_capture_without_auth(self):
        payment = await newebpay.create_payment("mile_test", 1000, "測試")
        result = await newebpay.capture_payment(payment["payment_id"])
        assert result["status"] == "error"


# ══════════════════════════════════════════════════════════════
# AuditService
# ══════════════════════════════════════════════════════════════

class TestAuditService:
    @pytest.mark.asyncio
    async def test_log_action(self):
        log = await audit.log_action("proj_1", CLIENT_ID, "project_created", {"title": "Test"})
        assert log["id"].startswith("log_")
        assert log["payload_hash"].startswith("sha256:")

    @pytest.mark.asyncio
    async def test_immutable_query(self):
        await audit.log_action("proj_1", CLIENT_ID, "project_created", {"a": 1})
        await audit.log_action("proj_1", CLIENT_ID, "milestone_created", {"b": 2})
        await audit.log_action("proj_2", FREELANCER_ID, "project_created", {"c": 3})

        result = await audit.get_by_project("proj_1")
        assert len(result["data"]) == 2

        filtered = await audit.get_by_project("proj_1", action="milestone_created")
        assert len(filtered["data"]) == 1


# ══════════════════════════════════════════════════════════════
# E2E: Full Lifecycle
# ══════════════════════════════════════════════════════════════

class TestE2ELifecycle:
    @pytest.mark.asyncio
    async def test_happy_path(self):
        """完整生命週期: intake → project → contract → fund → submit → approve"""

        # 1. Intake Agent 拆解需求
        intake_result = await intake.analyze(CLIENT_ID, {"input": "我想開發一個電商網站"})
        assert intake_result["project_name"] == "全方位電商平台"

        # 2. 建立專案
        proj = await project.create(CLIENT_ID, {
            "title": intake_result["project_name"],
            "description": intake_result["description"],
        })
        await project.publish(proj["id"], CLIENT_ID)
        await project.assign_freelancer(proj["id"], CLIENT_ID, FREELANCER_ID)

        # 3. 生成合約
        contract._seed_project({"id": proj["id"], "client_id": CLIENT_ID, "freelancer_id": FREELANCER_ID})
        c = await contract.generate(proj["id"], CLIENT_ID)
        await contract.sign(c["id"], CLIENT_ID, True)
        await contract.sign(c["id"], FREELANCER_ID, True)

        # 4. 建立里程碑 + 入金
        milestone._seed_project({
            "id": proj["id"],
            "client_id": CLIENT_ID,
            "freelancer_id": FREELANCER_ID,
            "status": "in_progress",
            "contract_status": "active",
        })
        ms = await milestone.create(proj["id"], CLIENT_ID, {
            "title": "前端開發", "description": "首頁", "amount": 10000,
            "checklist": ["RWD", "SEO"],
        })

        # 入金 → 模擬藍新 callback
        pay = await milestone.fund_milestone(ms["id"], CLIENT_ID)
        newebpay_pay = await newebpay.get_by_milestone(ms["id"])
        await newebpay.handle_notify({
            "MerchantOrderNo": newebpay_pay["order_no"],
            "Status": "SUCCESS",
            "TradeNo": "NP_e2e_001",
        })
        await milestone.handle_payment_authorized(ms["id"], "NP_e2e_001")

        # 5. 接案者交付
        ms = await milestone.get_by_id(ms["id"])
        assert ms["status"] == "funded"

        await milestone.submit_delivery(ms["id"], FREELANCER_ID, {
            "file_url": "https://s3.example.com/e2e.zip",
            "file_name": "e2e.zip", "file_size": 2048000,
            "content_hash": "sha256:e2e_hash",
        })

        # 6. 驗收
        await milestone.update_checklist(ms["id"], CLIENT_ID, 0, True)
        await milestone.update_checklist(ms["id"], CLIENT_ID, 1, True)
        result = await milestone.approve_milestone(ms["id"], CLIENT_ID)
        assert result["status"] == "approved"

        # 7. 驗證完整審計軌跡
        logs = audit._get_all()
        actions = [l["action"] for l in logs]
        assert "project_intake_analyzed" in actions
        assert "project_created" in actions
        assert "project_published" in actions
        assert "contract_generated" in actions
        assert "contract_signed" in actions
        assert "milestone_created" in actions
        assert "checkout_initiated" in actions
        assert "milestone_funded" in actions
        assert "delivery_submitted" in actions
        assert "milestone_approved" in actions
        assert "payment_captured" in actions
