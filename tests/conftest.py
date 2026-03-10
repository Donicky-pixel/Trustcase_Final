"""
TrustCase API - Test Fixtures
所有測試共用的 fixtures 和 helpers
"""
import sys
import os
import pytest

# 把 app/ 加到 Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))

# ⚠️ 必須在 import app 模組之前設定
# 標記為測試模式 → auth.py / database.py 走 mock/in-memory
os.environ["TESTING"] = "1"
os.environ.pop("SUPABASE_URL", None)
os.environ.pop("SUPABASE_KEY", None)
os.environ.pop("CLERK_ISSUER_URL", None)
os.environ.pop("OPENAI_API_KEY", None)


@pytest.fixture(autouse=True)
def clean_stores():
    """每個 test 跑前後清空所有 in-memory store"""
    yield
    # teardown
    from services import spec, milestone, escrow, contract, audit, deliverable, file, newebpay, project, quote
    spec._clear()
    milestone._clear()
    escrow._clear()
    contract._clear()
    audit._clear()
    deliverable._clear()
    file._clear()
    newebpay._clear()
    project._clear()
    quote._clear()


@pytest.fixture
def client_user():
    return {"id": "user_client_001", "role": "client"}


@pytest.fixture
def freelancer_user():
    return {"id": "user_freelancer_001", "role": "freelancer"}


@pytest.fixture
def freelancer_user_2():
    return {"id": "user_freelancer_002", "role": "freelancer"}


@pytest.fixture
def sample_project():
    return {
        "id": "proj_test_001",
        "client_id": "user_client_001",
        "freelancer_id": "user_freelancer_001",
        "status": "in_progress",
        "contract_status": "active",
    }


@pytest.fixture
def seed_project(sample_project):
    """Seed project into milestone + contract stores"""
    from services import milestone, contract
    milestone._seed_project(sample_project)
    contract._seed_project(sample_project)
    return sample_project
