// apps/web/src/types/index.ts
// Re-export from shared types package
export type * from '@trustcase/types';

// ── Web-app specific types (not shared with AI Worker) ──────

export type UserRole = 'CLIENT' | 'FREELANCER' | 'ADMIN';

export interface UserPublic {
  id: string;
  email: string;
  role: UserRole;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
  profile: UserProfilePublic | null;
}

export interface UserProfilePublic {
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  skills: string[];
  location: string | null;
  timezone: string | null;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
}
