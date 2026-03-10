"""
上傳服務層 (Upload Service)
業務邏輯：S3 頭像上傳與 Supabase 使用者頭像 URL 更新
"""
import uuid
import boto3
from fastapi import HTTPException, UploadFile
from supabase import Client
from core.config import settings


def _get_s3_client():
    return boto3.client(
        "s3",
        region_name=settings.AWS_REGION,
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    )


async def upload_avatar(supabase: Client, actual_id: str, file: UploadFile) -> dict:
    """上傳使用者頭像至 S3，並更新資料庫的 avatar_url"""
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="只支援 JPG, PNG, WebP 格式")

    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    key = f"avatars/{actual_id}/{uuid.uuid4()}.{ext}"

    try:
        content = await file.read()
        s3_client = _get_s3_client()
        s3_client.put_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=key,
            Body=content,
            ContentType=file.content_type,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"S3 上傳失敗: {str(e)}")

    avatar_url = f"https://{settings.S3_BUCKET_NAME}.s3.{settings.AWS_REGION}.amazonaws.com/{key}"

    try:
        supabase.table("users").update({"avatar_url": avatar_url}).eq("id", actual_id).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新頭像失敗: {str(e)}")

    return {"avatar_url": avatar_url}
