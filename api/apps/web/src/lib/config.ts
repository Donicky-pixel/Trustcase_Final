// ============================================================
// TrustCase - 應用程式配置
// 對應文件: TrustCase_Project_Structure.md §10 環境配置
// ============================================================

/**
 * 集中管理所有環境變數
 * 啟動時驗證必要變數是否存在
 */
export const config = {
  // ── App ─────────────────────────────────────────────────
  app: {
    name: 'TrustCase',
    version: process.env.npm_package_version || '0.1.0',
    build: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'local',
    env: (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },

  // ── S3 / File Upload ────────────────────────────────────
  s3: {
    bucket: process.env.S3_BUCKET || 'trustcase-uploads',
    region: process.env.S3_REGION || 'ap-northeast-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    cdnUrl: process.env.S3_CDN_URL || '',
  },

  // ── Upload Limits ───────────────────────────────────────
  upload: {
    maxSizeBytes: 50 * 1024 * 1024, // 50MB per API spec
    allowedTypes: [
      'application/zip',
      'application/x-zip-compressed',
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
      'video/mp4',
      'application/octet-stream',
    ],
    presignedUrlExpirySeconds: 3600, // 1 hour
    /** 不同 context 對應不同 S3 prefix */
    contextPrefixes: {
      deliverable: 'deliverables',
      avatar: 'avatars',
      kyc: 'kyc',
      evidence: 'evidence',
      attachment: 'attachments',
    } as Record<string, string>,
  },

  // ── Database ─────────────────────────────────────────────
  database: {
    url: process.env.DATABASE_URL || '',
  },

  // ── Clerk (Auth) ────────────────────────────────────────
  clerk: {
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
    secretKey: process.env.CLERK_SECRET_KEY || '',
    webhookSecret: process.env.CLERK_WEBHOOK_SECRET || '',
    /** 登入後尚未選角色時導向此路徑 */
    afterSignInUrl: '/onboarding/role',
    afterSignUpUrl: '/onboarding/role',
    /** 公開路由（不需登入） */
    publicRoutes: ['/', '/sign-in(.*)', '/sign-up(.*)', '/api/v1/health', '/api/v1/version', '/api/v1/webhooks/(.*)'],
  },

  // ── JWT (Phase 0 自建認證) ─────────────────────────────
  jwt: {
    /** HMAC-SHA256 簽名密鑰 — 正式環境必須設定強隨機值 */
    secret: process.env.JWT_SECRET || 'dev-secret-change-me-in-production-32chars!!',
    /** Access Token 有效期 (秒) — 預設 1 小時 */
    accessTokenTTL: Number(process.env.JWT_ACCESS_TTL) || 3600,
    /** Refresh Token 有效期 (秒) — 預設 30 天 */
    refreshTokenTTL: Number(process.env.JWT_REFRESH_TTL) || 30 * 24 * 3600,
    /** Token 簽發者 */
    issuer: 'trustcase',
  },

  // ── Password ──────────────────────────────────────────────
  password: {
    /** bcrypt rounds */
    saltRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
    /** 最小密碼長度 */
    minLength: 8,
    /** 最大密碼長度 (防 DoS) */
    maxLength: 128,
  },

  // ── Stripe ─────────────────────────────────────────────────
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    /** Connect 平台手續費比率 (12-15%) */
    platformFeePercent: Number(process.env.STRIPE_PLATFORM_FEE_PERCENT) || 12,
  },

  // ── 以下在各模組完成後逐步填入 ───────────────────────
  // openai: { ... },
} as const;
