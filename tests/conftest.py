# ============================================================
# TrustCase API - Test Configuration
# ============================================================

import pytest
from fastapi.testclient import TestClient

from trustcase_api.main import app
from trustcase_api.services import audit, project, milestone, spec, contract, intake, newebpay


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture(autouse=True)
def clear_stores():
    """每個測試前清空所有 in-memory stores"""
    yield
    audit._clear()
    project._clear()
    milestone._clear()
    spec._clear()
    contract._clear()
    intake._clear()
    newebpay._clear()


# ── Auth helpers ─────────────────────────────────────────────

CLIENT_ID = "user_client_001"
FREELANCER_ID = "user_freelancer_001"


def auth_headers(user_id: str = CLIENT_ID) -> dict:
    """Phase 0: X-Test-User-Id header"""
    return {"X-Test-User-Id": user_id}
