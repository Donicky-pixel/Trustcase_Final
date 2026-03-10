import { S3Client } from "@aws-sdk/client-s3";

// 初始化 S3 用戶端
export const s3Client = new S3Client({
  // 從截圖看你的區域是亞太地區(香港) ap-east-1 (或是台北，請以控制台顯示為主)
  // 截圖網址顯示為 ap-east-2，請務必確認
  region: import.meta.env.VITE_AWS_REGION || "ap-east-2", 
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
  },
});

export const S3_BUCKET_NAME = "trustcase";