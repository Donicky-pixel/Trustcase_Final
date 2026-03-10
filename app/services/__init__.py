"""
Services package - 業務邏輯層
所有對 Supabase 的資料庫操作都應在此層執行

各 route 自行 import 需要的 service，避免在 package init 強制匯入
導致缺少 optional dependency (如 boto3) 時整個 package 無法載入。
"""
