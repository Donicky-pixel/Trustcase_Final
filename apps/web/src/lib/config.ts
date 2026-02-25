// ============================================================
// TrustCase - 環境設定
// ============================================================

export const config = {
  env: (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test',
  version: process.env.APP_VERSION || '0.1.0',

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    accessExpiresIn: 15 * 60,       // 15 min
    refreshExpiresIn: 7 * 24 * 3600, // 7 days
  },

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  },

  newebpay: {
    merchantId: process.env.NEWEBPAY_MERCHANT_ID || '',
    hashKey: process.env.NEWEBPAY_HASH_KEY || '',
    hashIV: process.env.NEWEBPAY_HASH_IV || '',
  },

  ecpay: {
    merchantId: process.env.ECPAY_MERCHANT_ID || '',
    hashKey: process.env.ECPAY_HASH_KEY || '',
    hashIV: process.env.ECPAY_HASH_IV || '',
  },

  s3: {
    bucket: process.env.S3_BUCKET || 'trustcase-uploads',
    region: process.env.S3_REGION || 'ap-northeast-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
};
