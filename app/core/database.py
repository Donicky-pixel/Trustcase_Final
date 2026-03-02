# ============================================================
# TrustCase API - Database (Supabase Client)
#
# 有 SUPABASE_URL + SUPABASE_KEY → 正常連 Supabase
# 沒有 → supabase = None，各 service 自行判斷 fallback
# ============================================================

import os
import logging
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

load_dotenv()

_url: str = os.environ.get("SUPABASE_URL", "")
_key: str = os.environ.get("SUPABASE_KEY", "")

supabase = None

if _url and _key:
    try:
        from supabase import create_client, Client
        supabase: Client = create_client(_url, _key)
        logger.info("✅ Supabase client initialized")
    except ImportError:
        logger.warning("⚠️ supabase-py not installed, running without DB")
    except Exception as e:
        logger.warning(f"⚠️ Supabase init failed: {e}, running without DB")
else:
    logger.warning("⚠️ SUPABASE_URL or SUPABASE_KEY not set, running in-memory mode")


def is_connected() -> bool:
    """檢查 Supabase 是否可用"""
    return supabase is not None
