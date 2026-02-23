-- 1. 建立必要的擴充功能 (如果尚未建立)
CREATE EXTENSION IF NOT EXISTS "citext";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. 建立 Enum 類型
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'system_role_enum') THEN
        CREATE TYPE system_role_enum AS ENUM ('admin', 'user');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'identity_type_enum') THEN
        CREATE TYPE identity_type_enum AS ENUM ('client', 'freelancer', 'hybrid');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'kyc_status_enum') THEN
        CREATE TYPE kyc_status_enum AS ENUM ('unverified', 'pending', 'verified', 'rejected', 'expired');
    END IF;
END $$;

-- 3. 建立 users 資料表
-- 已移除 NOT NULL, UNIQUE, FOREIGN KEY 等限制
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_user_id TEXT, -- 已移除 UNIQUE, NOT NULL
    email CITEXT,       -- 已移除 UNIQUE, NOT NULL
    real_name TEXT,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    system_role system_role_enum DEFAULT 'user',
    identity_type identity_type_enum DEFAULT 'client',
    kyc_status kyc_status_enum DEFAULT 'unverified',
    kyc_verified_at TIMESTAMPTZ,
    phone TEXT,
    timezone TEXT DEFAULT 'Asia/Taipei',
    language TEXT DEFAULT 'zh-TW',
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- 4. 建立索引 (Index) 以利查詢效能，但不具備唯一性限制
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_identity_type ON users(identity_type) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_kyc_status ON users(kyc_status);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active) WHERE is_active = TRUE AND deleted_at IS NULL;

-- 5. 自動更新 updated_at 的 Function 與 Trigger (可選，但建議保留)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();