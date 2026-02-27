import uuid
import boto3
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from supabase import Client
from src.trustcase_api.api.deps import get_db
from src.trustcase_api.core.config import settings

router = APIRouter()

s3_client = boto3.client(
    "s3",
    region_name=settings.AWS_REGION,
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
)


@router.post("/avatar/{user_id}")
async def upload_avatar(
    user_id: str,
    file: UploadFile = File(...),
    supabase: Client = Depends(get_db),
):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="只支援 JPG, PNG, WebP 格式")

    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    key = f"avatars/{user_id}/{uuid.uuid4()}.{ext}"

    try:
        content = await file.read()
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
        supabase.table("users").update({"avatar_url": avatar_url}).eq("id", user_id).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新頭像失敗: {str(e)}")

    return {"avatar_url": avatar_url}
