# ============================================================
# TrustCase API - Database (Supabase Client)
#
# 唯一的 Supabase 連線入口
# 正式啟動: 必須設定 SUPABASE_URL + SUPABASE_KEY
# 測試模式: TESTING=1 時走 in-memory
# ============================================================

import os
import logging
from dotenv import load_dotenv

logger = logging.getLogger(__name__)
<<<<<<< HEAD

_TESTING = os.environ.get("TESTING") or os.environ.get("PYTEST_CURRENT_TEST")

if not _TESTING:
    load_dotenv()

_url: str = os.environ.get("SUPABASE_URL", "")
_key: str = os.environ.get("SUPABASE_KEY", "")
_service_key: str = os.environ.get("SUPABASE_SERVICE_KEY", "")
=======
load_dotenv()

_url: str = os.environ.get("SUPABASE_URL", "")
_key: str = os.environ.get("SUPABASE_KEY", "")
_TESTING = os.environ.get("TESTING") or os.environ.get("PYTEST_CURRENT_TEST")
>>>>>>> origin/trustcase_dev_v2

supabase = None
supabase_admin = None

if _url and _key and not _TESTING:
    try:
        from supabase import create_client, Client

        supabase: Client = create_client(_url, _key)
        logger.info("✅ Supabase client initialized")

        # Admin client（service_role key，繞過 RLS，僅供後端使用）
        if _service_key:
            supabase_admin: Client = create_client(_url, _service_key)
            logger.info("✅ Supabase admin client initialized")
        else:
            supabase_admin = supabase  # fallback：未設定時沿用 anon client
            logger.warning("⚠️ SUPABASE_SERVICE_KEY 未設定，admin client fallback 到 anon key（RLS 可能擋住部分寫入）")

    except ImportError:
        if not _TESTING:
            raise RuntimeError("❌ supabase-py 未安裝！請執行: pip install supabase")
        logger.warning("⚠️ supabase-py 未安裝，測試模式繼續")
    except Exception as e:
        if not _TESTING:
            raise RuntimeError(f"❌ Supabase 連線失敗: {e}")
        logger.warning(f"⚠️ Supabase init failed: {e}，測試模式繼續")
elif not _TESTING:
    raise ValueError(
        "❌ SUPABASE_URL 和 SUPABASE_KEY 必須設定！請在 .env 中加入:\n"
        "SUPABASE_URL=https://xxx.supabase.co\n"
        "SUPABASE_KEY=your_anon_key"
    )
else:
    logger.warning("⚠️ 測試模式，使用 in-memory")


def is_connected() -> bool:
    """檢查 Supabase 是否可用"""
    return supabase is not None


def get_supabase():
    """取得 Supabase client (相容原 db.py 介面)"""
    if supabase is None:
        raise RuntimeError("❌ Supabase 未連線，請檢查 SUPABASE_URL 和 SUPABASE_KEY")
    return supabase
<<<<<<< HEAD


def get_supabase_admin():
    """取得 Supabase admin client（service_role key，繞過 RLS，僅供後端使用）"""
    if supabase_admin is None:
        raise RuntimeError("❌ Supabase admin client 未初始化，請檢查 SUPABASE_URL 和 SUPABASE_SERVICE_KEY")
    return supabase_admin


def refresh_supabase():
    """重建 Supabase client，解決 httpx stale connection 問題"""
    global supabase
    if not (_url and _key):
        return supabase
    try:
        from supabase import create_client
        supabase = create_client(_url, _key)
        logger.info("🔄 Supabase client refreshed")
    except Exception as e:
        logger.error(f"❌ Supabase refresh failed: {e}")
    return supabase
=======
>>>>>>> origin/trustcase_dev_v2
