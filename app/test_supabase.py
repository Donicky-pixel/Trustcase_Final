"""
TrustCase — Supabase 連線測試
用法: cd app && python test_supabase.py
"""
import os
import sys
from dotenv import load_dotenv

load_dotenv()

url = os.environ.get("SUPABASE_URL", "")
key = os.environ.get("SUPABASE_KEY", "")

print("=" * 50)
print("TrustCase Supabase 連線測試")
print("=" * 50)

# 1. 檢查環境變數
if not url:
    print("❌ SUPABASE_URL 未設定")
    sys.exit(1)
if not key:
    print("❌ SUPABASE_KEY 未設定")
    sys.exit(1)

print(f"✅ SUPABASE_URL = {url[:40]}...")
print(f"✅ SUPABASE_KEY = {key[:10]}...{key[-4:]}")

# 2. 建立連線
try:
    from supabase import create_client
    supabase = create_client(url, key)
    print("✅ Supabase client 建立成功")
except ImportError:
    print("❌ supabase-py 未安裝，請執行: pip install supabase")
    sys.exit(1)
except Exception as e:
    print(f"❌ 連線失敗: {e}")
    sys.exit(1)

# 3. 測試查詢 — 逐表測試
tables = [
    "users",
    "projects",
    "milestones",
    "contracts",
    "contract_signatures",
    "deliverables",
    "attachments",
    "escrow_transactions",
    "specs",
    "audit_logs",
    "quotes",
    "skills",
    "user_skills",
]

print("\n--- 資料表測試 ---")
ok_count = 0
fail_count = 0

for table in tables:
    try:
        resp = supabase.table(table).select("*").limit(1).execute()
        count = len(resp.data) if resp.data else 0
        print(f"  ✅ {table:<25} → {count} row(s)")
        ok_count += 1
    except Exception as e:
        err = str(e)[:80]
        print(f"  ❌ {table:<25} → {err}")
        fail_count += 1

# 4. 測試 audit_logs 欄位
print("\n--- audit_logs 欄位測試 ---")
try:
    resp = supabase.table("audit_logs").select("*").limit(1).execute()
    if resp.data:
        columns = list(resp.data[0].keys())
        print(f"  欄位: {', '.join(columns)}")

        expected = ["id", "project_id", "actor_user_id", "action", "details", "curr_hash"]
        for col in expected:
            if col in columns:
                print(f"    ✅ {col}")
            else:
                print(f"    ❌ {col} — 缺少！")
    else:
        print("  ⚠️ audit_logs 是空的（無法驗證欄位）")
        # 嘗試 insert 一筆測試
        try:
            test_row = {
                "action": "test_connection",
                "details": {"test": True},
            }
            ins = supabase.table("audit_logs").insert(test_row).execute()
            if ins.data:
                columns = list(ins.data[0].keys())
                print(f"  ✅ Insert 測試成功，欄位: {', '.join(columns)}")
                # 不刪除（audit_logs 是 append-only）
            else:
                print("  ⚠️ Insert 無回傳")
        except Exception as e:
            print(f"  ❌ Insert 測試失敗: {str(e)[:100]}")
except Exception as e:
    print(f"  ❌ {str(e)[:100]}")

# 5. 總結
print(f"\n{'=' * 50}")
print(f"結果: {ok_count} 通過 / {fail_count} 失敗 / {len(tables)} 總計")
if fail_count == 0:
    print("🎉 全部通過！Supabase 連線正常。")
else:
    print("⚠️ 有失敗的表，可能需要跑 migration。")
print("=" * 50)
