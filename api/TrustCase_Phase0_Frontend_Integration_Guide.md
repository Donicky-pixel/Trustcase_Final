# TrustCase Phase 0 — API 前端整合使用指南

---

**文件版本:** `v1.0`
**適用對象:** 前端開發組員
**前置知識:** Next.js 14 App Router 基礎
**對應後端:** `trustcase-phase0.zip` (48 個檔案)

---

## 目錄

- [0. 全局架構：請求怎麼走？](#0-全局架構請求怎麼走)
- [1. 環境準備](#1-環境準備)
- [2. API Client 封裝](#2-api-client-封裝)
- [3. Server Actions 層（BFF 模式）](#3-server-actions-層bff-模式)
- [4. 15 支 API 端點完整整合範本](#4-15-支-api-端點完整整合範本)
- [5. React Hooks 封裝](#5-react-hooks-封裝)
- [6. 前端元件串接範例](#6-前端元件串接範例)
- [7. 錯誤處理策略](#7-錯誤處理策略)
- [8. Token 生命週期管理](#8-token-生命週期管理)
- [9. Webhook 與前端的互動](#9-webhook-與前端的互動)
- [10. 整合 Checklist](#10-整合-checklist)

---

## 0. 全局架構：請求怎麼走？

### 0.1 TrustCase 的三層呼叫鏈

```
┌──────────────────────────────────────────────────────────────┐
│                        使用者瀏覽器                           │
│  React Component → useAuth() hook → Server Action            │
└──────────────┬───────────────────────────────────────────────┘
               │ (1) 呼叫 Server Action（不經過 HTTP）
               ▼
┌──────────────────────────────────────────────────────────────┐
│              Next.js Server Actions (BFF 層)                  │
│  features/auth/actions/auth.actions.ts                        │
│  職責: 驗證輸入 → 帶上 Token → 呼叫 API Route → 處理錯誤      │
└──────────────┬───────────────────────────────────────────────┘
               │ (2) fetch('http://localhost:3000/api/v1/auth/...')
               ▼
┌──────────────────────────────────────────────────────────────┐
│              Next.js API Routes (實際後端)                     │
│  app/api/v1/auth/register/route.ts                           │
│  職責: 解析請求 → 呼叫 Service → 回傳 JSON                    │
└──────────────────────────────────────────────────────────────┘
```

### 0.2 為什麼不讓 React 直接呼叫 API Route？

| 方式 | 問題 |
|------|------|
| ❌ React → API Route | Token 暴露在瀏覽器、跨域問題、每個元件都要重複寫 fetch 邏輯 |
| ✅ React → Server Action → API Route | Token 在伺服器處理、統一錯誤格式、可重用 |

**Server Action 是 Next.js 14 的核心功能**：在伺服器端執行的函式，前端可以像呼叫本地函式一樣呼叫它，但實際上是 RPC（遠端程序呼叫）。

### 0.3 Phase 0 的 15 支 API 完整清單

| # | 方法 | 端點路徑 | 用途 | 需登入 |
|---|------|---------|------|--------|
| 1 | `GET` | `/api/v1/system/health` | 健康檢查 | ❌ |
| 2 | `GET` | `/api/v1/system/version` | 版本資訊 | ❌ |
| 3 | `POST` | `/api/v1/files/upload` | 上傳檔案 | ✅ |
| 4 | `POST` | `/api/v1/auth/register` | 註冊帳號 | ❌ |
| 5 | `POST` | `/api/v1/auth/login` | 登入 | ❌ |
| 6 | `POST` | `/api/v1/auth/refresh` | 刷新 Token | ✅ (Refresh Token) |
| 7 | `POST` | `/api/v1/auth/logout` | 登出 | ✅ |
| 8 | `GET` | `/api/v1/auth/me` | 取得個人資料 | ✅ |
| 9 | `PATCH` | `/api/v1/auth/me` | 更新個人資料 | ✅ |
| 10 | `PATCH` | `/api/v1/auth/me/password` | 修改密碼 | ✅ |
| 11 | `POST` | `/api/v1/auth/role` | 選擇角色 | ✅ |
| 12 | `POST` | `/api/v1/auth/verify/linkedin` | LinkedIn 驗證 | ✅ |
| 13 | `POST` | `/api/v1/auth/verify/github` | GitHub 連結 | ✅ |
| 14 | `POST` | `/api/v1/webhooks/stripe` | Stripe Webhook | ❌ (簽名驗證) |
| 15 | `POST` | `/api/v1/webhooks/clerk` | Clerk Webhook | ❌ (簽名驗證) |

> **注意：** #14、#15 是 Webhook，由 Stripe/Clerk 主動呼叫，前端不會直接觸碰。

---

## 1. 環境準備

### 1.1 解壓 Phase 0 包到 Monorepo

```bash
# 假設你已有 monorepo 根目錄
cd trustcase/

# 解壓 Phase 0 包
unzip trustcase-phase0.zip -d .

# 安裝依賴
pnpm install

# 設定環境變數
cp apps/web/.env.example apps/web/.env.local
```

### 1.2 設定 `.env.local`

```bash
# apps/web/.env.local

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT (Phase 0 自建 JWT；Phase 1 換 Clerk)
JWT_ACCESS_SECRET=your-dev-access-secret-at-least-32-chars-long
JWT_REFRESH_SECRET=your-dev-refresh-secret-at-least-32-chars-long
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Stripe Webhook (Phase 0)
STRIPE_WEBHOOK_SECRET=whsec_test_xxx

# Clerk Webhook (Phase 0)
CLERK_WEBHOOK_SECRET=whsec_test_xxx
```

### 1.3 啟動開發伺服器

```bash
pnpm dev
# → http://localhost:3000
# → API: http://localhost:3000/api/v1/system/health
```

---

## 2. API Client 封裝

### 2.1 建立統一的 API 客戶端

這個檔案是**所有前端 API 呼叫的唯一入口**，負責處理 Token 注入、錯誤統一化、自動刷新。

```
📁 apps/web/src/lib/api-client.ts    ← 新建此檔案
```

```typescript
// ============================================================
// apps/web/src/lib/api-client.ts
// 統一 API 客戶端 — 所有 Server Action 都透過此檔案呼叫後端
//
// 為什麼需要這個檔案？
// 1. Token 管理集中一處（不用每個 action 都手動帶 header）
// 2. 錯誤格式統一化（後端的各種錯誤 → 前端統一的 ApiError）
// 3. 自動 Token 刷新（Access Token 過期時自動用 Refresh Token 換新的）
// ============================================================

import { cookies } from 'next/headers';

// ── 型別定義 ──────────────────────────────────────────────

/** TrustCase 標準錯誤格式（對應 API Spec §5.1） */
export interface ApiError {
  type: string;       // "invalid_request_error" | "api_error"
  code: string;       // "parameter_invalid" | "authentication_failed" | ...
  message: string;    // 人類可讀的錯誤訊息
  param?: string;     // 哪個欄位有問題（可選）
}

/** API 統一回傳格式 */
export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };

// ── 常數 ────────────────────────────────────────────────

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const API_PREFIX = '/api/v1';

// ── Token 管理 ──────────────────────────────────────────

/**
 * 從 Cookie 取得 Access Token。
 *
 * Phase 0: 使用自建 JWT，存在 httpOnly cookie 中
 * Phase 1: 換成 Clerk Session Token
 */
async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get('access_token')?.value ?? null;
}

async function getRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get('refresh_token')?.value ?? null;
}

/**
 * 嘗試用 Refresh Token 取得新的 Access Token。
 * 如果刷新成功，回傳新的 Access Token。
 * 如果刷新失敗（Refresh Token 也過期了），回傳 null。
 */
async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${BASE_URL}${API_PREFIX}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!res.ok) return null;

    const json = await res.json();
    // 新 Token 會透過 Set-Cookie header 自動寫入
    return json.data?.access_token ?? null;
  } catch {
    return null;
  }
}

// ── 核心請求函式 ────────────────────────────────────────

/**
 * 發送 API 請求的核心函式。
 *
 * 流程：
 * 1. 從 Cookie 取得 Access Token
 * 2. 發送請求
 * 3. 如果 401 (Token 過期) → 自動刷新 → 重試一次
 * 4. 解析回應為統一格式 ApiResult<T>
 *
 * @param endpoint - API 路徑（例如 '/auth/me'）
 * @param options  - fetch 選項（method、body 等）
 * @returns ApiResult<T>
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const url = `${BASE_URL}${API_PREFIX}${endpoint}`;

  // ── 組裝 Headers ──
  const token = await getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    // ── 第一次請求 ──
    let res = await fetch(url, { ...options, headers });

    // ── 401 自動刷新 ──
    if (res.status === 401 && token) {
      const newToken = await tryRefreshToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        res = await fetch(url, { ...options, headers });
      }
    }

    // ── 解析回應 ──
    const json = await res.json();

    if (!res.ok) {
      // 後端回傳的錯誤格式：{ error: { type, code, message, param } }
      const apiError: ApiError = json.error || {
        type: 'api_error',
        code: 'unknown_error',
        message: json.message || `HTTP ${res.status}`,
      };
      return { success: false, error: apiError };
    }

    // 後端回傳的成功格式：{ data: ... } 或直接回傳物件
    return { success: true, data: (json.data ?? json) as T };

  } catch (err) {
    // 網路錯誤、JSON 解析錯誤等
    return {
      success: false,
      error: {
        type: 'api_error',
        code: 'network_error',
        message: err instanceof Error ? err.message : '網路請求失敗',
      },
    };
  }
}

// ── 便利方法 ────────────────────────────────────────────

/** GET 請求 */
export function apiGet<T>(endpoint: string) {
  return apiRequest<T>(endpoint, { method: 'GET' });
}

/** POST 請求 */
export function apiPost<T>(endpoint: string, body?: unknown) {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

/** PATCH 請求 */
export function apiPatch<T>(endpoint: string, body?: unknown) {
  return apiRequest<T>(endpoint, {
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  });
}

/** DELETE 請求 */
export function apiDelete<T>(endpoint: string) {
  return apiRequest<T>(endpoint, { method: 'DELETE' });
}
```

### 2.2 為什麼不用 axios 或 ky？

在 Next.js Server Actions 內部，原生 `fetch` 有特殊優化（如自動 cookie 處理、request deduplication）。第三方函式庫反而會繞過這些最佳化。

---

## 3. Server Actions 層（BFF 模式）

### 3.1 Server Actions 是什麼？

```typescript
// Server Action = 在伺服器端執行的函式
// 前端呼叫它時，Next.js 自動幫你做 RPC（遠端呼叫）
// 你不需要自己寫 fetch、不需要處理 CORS、不需要自己建 API endpoint

'use server';  // ← 這一行讓 Next.js 知道「以下的函式在伺服器端執行」

export async function login(email: string, password: string) {
  // 這裡的程式碼在伺服器跑，前端看不到
  // 可以安全地帶 Token、呼叫內部 API、存取環境變數
}
```

### 3.2 檔案位置

```
apps/web/src/
├── features/
│   └── auth/
│       ├── actions/
│       │   └── auth.actions.ts    ← ⭐ 所有 Auth 相關的 Server Actions
│       ├── types.ts               ← Auth Feature 專屬型別
│       ├── components/            ← Auth UI 元件 (LoginForm, RegisterForm...)
│       │   └── index.ts
│       ├── hooks/                 ← Auth React Hooks
│       │   └── useAuth.ts
│       └── index.ts               ← Public API (統一匯出)
```

### 3.3 完整的 Auth Server Actions

```typescript
// ============================================================
// apps/web/src/features/auth/actions/auth.actions.ts
//
// Auth Feature 的 Server Actions 層 (BFF)
//
// 設計原則：
// 1. 每個 public function 對應一個使用者動作
// 2. 輸入驗證在這裡做（用 Zod）
// 3. 呼叫 apiClient 與後端溝通
// 4. 回傳統一的 ActionResult<T> 格式
// ============================================================

'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiPost, apiGet, apiPatch, type ApiResult } from '@/lib/api-client';
import type {
  PublicUser,
  LoginResponse,
  RegisterResponse,
} from '../types';

// ── 型別定義 ──────────────────────────────────────────────

/** Server Action 的統一回傳格式 */
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

// ── 1. 註冊 ──────────────────────────────────────────────

/**
 * 使用者註冊。
 *
 * 呼叫: POST /api/v1/auth/register
 * 前端用法: const result = await register({ email, password, ... })
 *
 * Phase 0: 自建 JWT → 註冊成功後自動設定 Cookie
 * Phase 1: 改用 Clerk signUp()
 */
export async function register(input: {
  email: string;
  password: string;
  display_name: string;
  role: 'client' | 'freelancer';
}): Promise<ActionResult<PublicUser>> {

  // 1) 前端輸入驗證（Server Action 層做，不信任 client 端）
  if (!input.email || !input.email.includes('@')) {
    return { success: false, error: '請輸入有效的 Email', code: 'parameter_invalid' };
  }
  if (!input.password || input.password.length < 8) {
    return { success: false, error: '密碼至少 8 位', code: 'parameter_invalid' };
  }
  if (!input.display_name || input.display_name.trim().length < 2) {
    return { success: false, error: '顯示名稱至少 2 個字', code: 'parameter_invalid' };
  }

  // 2) 呼叫 API Route
  const result = await apiPost<RegisterResponse>('/auth/register', input);

  // 3) 處理結果
  if (!result.success) {
    return { success: false, error: result.error.message, code: result.error.code };
  }

  // 4) 設定 Token Cookie
  const cookieStore = await cookies();
  cookieStore.set('access_token', result.data.access_token, {
    httpOnly: true,       // JavaScript 無法讀取（防 XSS）
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60,      // 15 分鐘
    path: '/',
  });
  cookieStore.set('refresh_token', result.data.refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,  // 7 天
    path: '/',
  });

  return { success: true, data: result.data.user };
}


// ── 2. 登入 ──────────────────────────────────────────────

/**
 * 使用者登入。
 *
 * 呼叫: POST /api/v1/auth/login
 * 成功後: 設定 httpOnly Cookie + 導向 /projects
 */
export async function login(input: {
  email: string;
  password: string;
}): Promise<ActionResult<PublicUser>> {

  if (!input.email || !input.password) {
    return { success: false, error: '請輸入 Email 和密碼' };
  }

  const result = await apiPost<LoginResponse>('/auth/login', input);

  if (!result.success) {
    // 對使用者友善的錯誤訊息映射
    const friendlyMessages: Record<string, string> = {
      authentication_failed: 'Email 或密碼錯誤',
      resource_not_found: '此帳號不存在',
    };
    const msg = friendlyMessages[result.error.code] || result.error.message;
    return { success: false, error: msg, code: result.error.code };
  }

  // 設定 Cookie
  const cookieStore = await cookies();
  cookieStore.set('access_token', result.data.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60,
    path: '/',
  });
  cookieStore.set('refresh_token', result.data.refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,
    path: '/',
  });

  return { success: true, data: result.data.user };
}


// ── 3. 登出 ──────────────────────────────────────────────

/**
 * 使用者登出。
 *
 * 呼叫: POST /api/v1/auth/logout
 * 成功後: 清除 Cookie + 導向 /
 */
export async function logout(): Promise<ActionResult<{ message: string }>> {
  const result = await apiPost<{ message: string }>('/auth/logout');

  // 不管 API 有沒有成功，都清掉本地 Cookie
  const cookieStore = await cookies();
  cookieStore.delete('access_token');
  cookieStore.delete('refresh_token');

  if (!result.success) {
    // 即使 API 失敗也算登出成功（Cookie 已清除）
    return { success: true, data: { message: '已登出' } };
  }

  return { success: true, data: result.data };
}


// ── 4. 取得當前使用者資料 ────────────────────────────────

/**
 * 取得目前登入使用者的資料。
 *
 * 呼叫: GET /api/v1/auth/me
 * 前端用法: 在 layout.tsx 或 useAuth hook 中呼叫
 */
export async function getMe(): Promise<ActionResult<PublicUser>> {
  const result = await apiGet<PublicUser>('/auth/me');

  if (!result.success) {
    return { success: false, error: result.error.message, code: result.error.code };
  }

  return { success: true, data: result.data };
}


// ── 5. 更新個人資料 ──────────────────────────────────────

/**
 * 更新目前使用者的資料。
 *
 * 呼叫: PATCH /api/v1/auth/me
 * 可更新欄位（白名單）: display_name, bio, avatar_url, portfolio_url, linkedin_url, github_url
 */
export async function updateProfile(input: {
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  portfolio_url?: string;
  linkedin_url?: string;
  github_url?: string;
}): Promise<ActionResult<PublicUser>> {

  // 過濾掉 undefined 值
  const cleanInput = Object.fromEntries(
    Object.entries(input).filter(([_, v]) => v !== undefined)
  );

  if (Object.keys(cleanInput).length === 0) {
    return { success: false, error: '至少需要更新一個欄位' };
  }

  const result = await apiPatch<PublicUser>('/auth/me', cleanInput);

  if (!result.success) {
    return { success: false, error: result.error.message, code: result.error.code };
  }

  return { success: true, data: result.data };
}


// ── 6. 修改密碼 ──────────────────────────────────────────

/**
 * 修改密碼。
 *
 * 呼叫: PATCH /api/v1/auth/me/password
 * 成功後: 所有 Session 失效，使用者需重新登入
 */
export async function changePassword(input: {
  current_password: string;
  new_password: string;
}): Promise<ActionResult<{ message: string }>> {

  if (!input.current_password) {
    return { success: false, error: '請輸入目前密碼' };
  }
  if (!input.new_password || input.new_password.length < 8) {
    return { success: false, error: '新密碼至少 8 位' };
  }
  if (input.current_password === input.new_password) {
    return { success: false, error: '新密碼不能與目前密碼相同' };
  }

  const result = await apiPatch<{ message: string }>('/auth/me/password', input);

  if (!result.success) {
    const msg = result.error.code === 'authentication_failed'
      ? '目前密碼不正確'
      : result.error.message;
    return { success: false, error: msg, code: result.error.code };
  }

  return { success: true, data: result.data };
}


// ── 7. 選擇角色 (Onboarding) ────────────────────────────

/**
 * 首次角色選擇。
 *
 * 呼叫: POST /api/v1/auth/role
 * 場景: 註冊完成後的 Onboarding 頁面
 */
export async function selectRole(
  role: 'client' | 'freelancer'
): Promise<ActionResult<PublicUser>> {

  const result = await apiPost<PublicUser>('/auth/role', { role });

  if (!result.success) {
    return { success: false, error: result.error.message, code: result.error.code };
  }

  return { success: true, data: result.data };
}


// ── 8. LinkedIn 驗證 ─────────────────────────────────────

/**
 * 完成 LinkedIn 認證。
 *
 * 呼叫: POST /api/v1/auth/verify/linkedin
 * 場景: 業主完成 LinkedIn OAuth 後，前端把 URL 傳回後端
 */
export async function verifyLinkedIn(
  linkedinUrl: string
): Promise<ActionResult<PublicUser>> {

  if (!linkedinUrl || !linkedinUrl.includes('linkedin.com')) {
    return { success: false, error: '請提供有效的 LinkedIn 個人檔案網址' };
  }

  const result = await apiPost<PublicUser>('/auth/verify/linkedin', {
    linkedin_url: linkedinUrl,
  });

  if (!result.success) {
    return { success: false, error: result.error.message, code: result.error.code };
  }

  return { success: true, data: result.data };
}


// ── 9. GitHub 連結 ───────────────────────────────────────

/**
 * 連結 GitHub 帳號。
 *
 * 呼叫: POST /api/v1/auth/verify/github
 * 場景: 接案者連結 GitHub 帳號以展示作品
 */
export async function verifyGitHub(
  githubUrl: string
): Promise<ActionResult<PublicUser>> {

  if (!githubUrl || !githubUrl.includes('github.com')) {
    return { success: false, error: '請提供有效的 GitHub 個人檔案網址' };
  }

  const result = await apiPost<PublicUser>('/auth/verify/github', {
    github_url: githubUrl,
  });

  if (!result.success) {
    return { success: false, error: result.error.message, code: result.error.code };
  }

  return { success: true, data: result.data };
}
```

---

## 4. 15 支 API 端點完整整合範本

### 4.1 快速參照表：每支 API 的呼叫方式

```
┌─────────────────────────────────────────────────────────────────────┐
│ 端點                          │ Server Action         │ 前端用法     │
├───────────────────────────────┼───────────────────────┼──────────────┤
│ GET  /system/health           │ (不需要，直接 fetch)  │ 監控用       │
│ GET  /system/version          │ (不需要，直接 fetch)  │ Footer 顯示  │
│ POST /files/upload            │ uploadFile()          │ 拖拽上傳元件 │
│ POST /auth/register           │ register()            │ 註冊表單     │
│ POST /auth/login              │ login()               │ 登入表單     │
│ POST /auth/refresh            │ (api-client 自動處理) │ 自動         │
│ POST /auth/logout             │ logout()              │ 導航列登出鍵 │
│ GET  /auth/me                 │ getMe()               │ Layout 載入  │
│ PATCH /auth/me                │ updateProfile()       │ 設定頁面     │
│ PATCH /auth/me/password       │ changePassword()      │ 設定頁面     │
│ POST /auth/role               │ selectRole()          │ Onboarding   │
│ POST /auth/verify/linkedin    │ verifyLinkedIn()      │ 驗證流程     │
│ POST /auth/verify/github      │ verifyGitHub()        │ 驗證流程     │
│ POST /webhooks/stripe         │ (Stripe 直接呼叫)     │ 無           │
│ POST /webhooks/clerk          │ (Clerk 直接呼叫)      │ 無           │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.2 檔案上傳的特殊處理

檔案上傳不使用 JSON，而是 `FormData`：

```typescript
// features/auth/actions/auth.actions.ts （補充）

/**
 * 上傳檔案。
 *
 * 呼叫: POST /api/v1/files/upload
 * 前端用法: const result = await uploadFile(formData)
 *
 * ⚠️ 這支 API 使用 multipart/form-data，不是 JSON
 */
export async function uploadFile(
  formData: FormData
): Promise<ActionResult<{ file_id: string; url: string }>> {
  const token = (await cookies()).get('access_token')?.value;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/v1/files/upload`,
      {
        method: 'POST',
        headers: {
          // ⚠️ 不要設 Content-Type！fetch 會自動設定 multipart boundary
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,  // 直接傳 FormData
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { success: false, error: json.error?.message || '上傳失敗' };
    }
    return { success: true, data: json.data };
  } catch {
    return { success: false, error: '網路錯誤' };
  }
}
```

---

## 5. React Hooks 封裝

### 5.1 useAuth Hook

```typescript
// ============================================================
// apps/web/src/features/auth/hooks/useAuth.ts
//
// Auth 狀態管理 Hook
// 負責: 登入狀態追蹤、使用者資料快取、Loading 狀態
// ============================================================

'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import {
  login as loginAction,
  logout as logoutAction,
  register as registerAction,
  getMe,
  updateProfile as updateProfileAction,
  type ActionResult,
} from '../actions/auth.actions';

// ── 型別 ────────────────────────────────────────────────

interface User {
  id: string;
  email: string;
  display_name: string;
  role: string;
  is_verified: boolean;
  avatar_url?: string;
  bio?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// ── Hook ────────────────────────────────────────────────

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });
  const [isPending, startTransition] = useTransition();

  // ── 初始化：載入使用者資料 ──
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    const result = await getMe();

    if (result.success) {
      setState({
        user: result.data as User,
        isLoading: false,
        isAuthenticated: true,
      });
    } else {
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  // ── 登入 ──
  const login = useCallback(async (email: string, password: string) => {
    const result = await loginAction({ email, password });
    if (result.success) {
      setState({
        user: result.data as User,
        isLoading: false,
        isAuthenticated: true,
      });
    }
    return result;
  }, []);

  // ── 註冊 ──
  const register = useCallback(async (input: {
    email: string;
    password: string;
    display_name: string;
    role: 'client' | 'freelancer';
  }) => {
    const result = await registerAction(input);
    if (result.success) {
      setState({
        user: result.data as User,
        isLoading: false,
        isAuthenticated: true,
      });
    }
    return result;
  }, []);

  // ── 登出 ──
  const logout = useCallback(async () => {
    await logoutAction();
    setState({ user: null, isLoading: false, isAuthenticated: false });
  }, []);

  // ── 更新資料 ──
  const updateProfile = useCallback(async (input: Record<string, string>) => {
    const result = await updateProfileAction(input);
    if (result.success) {
      setState(prev => ({
        ...prev,
        user: result.data as User,
      }));
    }
    return result;
  }, []);

  return {
    ...state,
    isPending,
    login,
    register,
    logout,
    updateProfile,
    refresh: loadUser,
  };
}
```

---

## 6. 前端元件串接範例

### 6.1 登入表單

```tsx
// apps/web/src/features/auth/components/LoginForm.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const result = await login(email, password);

    if (result.success) {
      router.push('/projects');     // 登入成功 → 跳轉到專案列表
    } else {
      setError(result.error);       // 顯示錯誤訊息
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-md text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 block w-full rounded-md border px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          密碼
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 block w-full rounded-md border px-3 py-2"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-white
                   disabled:opacity-50"
      >
        {isLoading ? '登入中...' : '登入'}
      </button>
    </form>
  );
}
```

### 6.2 個人設定頁面

```tsx
// apps/web/src/app/(dashboard)/settings/page.tsx

'use client';

import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { changePassword } from '@/features/auth/actions/auth.actions';

export default function SettingsPage() {
  const { user, isLoading, updateProfile } = useAuth();
  const [message, setMessage] = useState('');

  if (isLoading) return <div>載入中...</div>;
  if (!user) return <div>請先登入</div>;

  // ── 更新顯示名稱 ──
  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const result = await updateProfile({
      display_name: fd.get('display_name') as string,
      bio: fd.get('bio') as string,
    });
    setMessage(result.success ? '✅ 已更新' : `❌ ${result.error}`);
  }

  // ── 修改密碼 ──
  async function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const result = await changePassword({
      current_password: fd.get('current_password') as string,
      new_password: fd.get('new_password') as string,
    });
    setMessage(result.success ? '✅ 密碼已更新，請重新登入' : `❌ ${result.error}`);
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold">個人設定</h1>

      {message && (
        <div className="p-3 rounded-md bg-gray-100 text-sm">{message}</div>
      )}

      {/* 基本資料區塊 */}
      <section>
        <h2 className="text-lg font-semibold mb-4">基本資料</h2>
        <form onSubmit={handleProfileSubmit} className="space-y-3">
          <div>
            <label className="block text-sm">顯示名稱</label>
            <input
              name="display_name"
              defaultValue={user.display_name}
              className="mt-1 block w-full rounded-md border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm">自我介紹</label>
            <textarea
              name="bio"
              defaultValue={user.bio || ''}
              rows={3}
              className="mt-1 block w-full rounded-md border px-3 py-2"
            />
          </div>
          <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-white">
            儲存
          </button>
        </form>
      </section>

      {/* 修改密碼區塊 */}
      <section>
        <h2 className="text-lg font-semibold mb-4">修改密碼</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-3">
          <input name="current_password" type="password" placeholder="目前密碼"
                 className="block w-full rounded-md border px-3 py-2" required />
          <input name="new_password" type="password" placeholder="新密碼（至少 8 位）"
                 className="block w-full rounded-md border px-3 py-2" required minLength={8} />
          <button type="submit" className="rounded-md bg-red-600 px-4 py-2 text-white">
            修改密碼
          </button>
        </form>
      </section>
    </div>
  );
}
```

### 6.3 導航列（登入/登出狀態切換）

```tsx
// apps/web/src/components/Navbar.tsx

'use client';

import Link from 'next/link';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function Navbar() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  return (
    <nav className="flex items-center justify-between p-4 border-b">
      <Link href="/" className="font-bold text-xl">TrustCase</Link>

      <div className="flex items-center gap-4">
        {isLoading ? (
          <span className="text-gray-400">載入中...</span>
        ) : isAuthenticated ? (
          <>
            <span className="text-sm text-gray-600">
              {user?.display_name} ({user?.role})
            </span>
            <Link href="/settings" className="text-sm underline">設定</Link>
            <button
              onClick={() => logout()}
              className="text-sm text-red-600 underline"
            >
              登出
            </button>
          </>
        ) : (
          <>
            <Link href="/sign-in" className="text-sm underline">登入</Link>
            <Link href="/sign-up"
                  className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white">
              註冊
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
```

---

## 7. 錯誤處理策略

### 7.1 三層錯誤防線

```
第 1 層：前端表單驗證（即時回饋）
  ↓ 通過
第 2 層：Server Action 驗證（伺服器端安全檢查）
  ↓ 通過
第 3 層：API Route 驗證（最終防線，Pydantic / 自定義 Error）
```

### 7.2 錯誤碼 → 使用者友善訊息映射

```typescript
// apps/web/src/lib/error-messages.ts

/**
 * 把後端的 error.code 轉換為使用者看得懂的中文訊息。
 *
 * 為什麼在前端做這個映射？
 * - 後端的 error message 是給工程師看的英文
 * - 使用者需要看到中文、友善、可操作的提示
 * - 不同頁面對同一個錯誤可能需要不同的顯示方式
 */
export const ERROR_MESSAGES: Record<string, string> = {
  // 認證錯誤
  authentication_failed: '帳號或密碼不正確',
  token_expired: '登入已過期，請重新登入',
  token_invalid: '登入狀態異常，請重新登入',

  // 資源錯誤
  resource_not_found: '找不到資料',
  permission_denied: '您沒有權限執行此操作',

  // 驗證錯誤
  parameter_invalid: '輸入格式有誤',
  parameter_missing: '缺少必要欄位',
  email_already_exists: '此 Email 已被註冊',

  // 狀態錯誤
  state_conflict: '目前狀態不允許此操作',

  // 系統錯誤
  network_error: '網路連線失敗，請檢查網路後重試',
  unknown_error: '系統發生錯誤，請稍後再試',
};

export function getErrorMessage(code?: string): string {
  if (!code) return ERROR_MESSAGES.unknown_error;
  return ERROR_MESSAGES[code] || ERROR_MESSAGES.unknown_error;
}
```

---

## 8. Token 生命週期管理

### 8.1 Phase 0 的 Token 流程

```
使用者登入
    │
    ▼
┌──────────────────────────────────────┐
│ POST /auth/login                      │
│ → 回傳 access_token + refresh_token   │
└──────────────┬───────────────────────┘
               │
    ┌──────────▼──────────┐
    │  Server Action       │
    │  設定 httpOnly Cookie │
    │  - access_token  15m │
    │  - refresh_token 7d  │
    └──────────┬──────────┘
               │
               ▼
    使用者正常操作 (每個 API 呼叫自動帶 access_token)
               │
     ─ ─ ─ ─ ─│─ ─ ─ ─ ─ 15 分鐘後 ─ ─ ─ ─ ─
               │
               ▼
    API 回傳 401 (access_token 過期)
               │
               ▼
┌──────────────────────────────────────┐
│ api-client.ts 自動執行:               │
│ 1. 偵測到 401                         │
│ 2. 用 refresh_token 呼叫 /auth/refresh│
│ 3. 取得新的 access_token              │
│ 4. 用新 token 重試原本的請求           │
│    (使用者完全無感)                     │
└──────────────────────────────────────┘
               │
     ─ ─ ─ ─ ─│─ ─ ─ ─ ─ 7 天後 ─ ─ ─ ─ ─
               │
               ▼
    refresh_token 也過期了
               │
               ▼
    導向登入頁面（使用者需要重新登入）
```

### 8.2 Phase 1 遷移說明

Phase 1 換成 Clerk 後，整個 Token 管理都由 Clerk SDK 處理：

```typescript
// Phase 0（目前）
const token = cookies().get('access_token')?.value;
headers['Authorization'] = `Bearer ${token}`;

// Phase 1（未來）
import { auth } from '@clerk/nextjs';
const { getToken } = auth();
const token = await getToken();
headers['Authorization'] = `Bearer ${token}`;
// Cookie 管理、Token 刷新全部交給 Clerk，api-client.ts 只要改這幾行
```

---

## 9. Webhook 與前端的互動

### 9.1 Webhook 不是前端呼叫的

Webhook 是**第三方服務 → 我們的後端**的通知機制，前端不需要也不能呼叫。

```
Stripe 伺服器 ──HTTP POST──▶ /api/v1/webhooks/stripe
Clerk 伺服器  ──HTTP POST──▶ /api/v1/webhooks/clerk
```

### 9.2 前端如何知道 Webhook 觸發了什麼？

**方法一：輪詢 (Polling)**

```typescript
// 例：使用者完成 Stripe 付款後，前端定期檢查里程碑狀態
async function waitForPaymentConfirmation(milestoneId: string) {
  for (let i = 0; i < 30; i++) {  // 最多等 30 秒
    const result = await getMilestone(milestoneId);
    if (result.success && result.data.status === 'funded') {
      return result.data;  // 付款已確認！
    }
    await new Promise(r => setTimeout(r, 1000));  // 等 1 秒
  }
  throw new Error('付款確認逾時');
}
```

**方法二（Phase 1）：即時推送 (Stream Chat / WebSocket)**

---

## 10. 整合 Checklist

### 10.1 新建前端頁面時的標準流程

```
✅ Step 1: 確認需要呼叫哪些 API
   → 查看上面的 15 支 API 對照表

✅ Step 2: 在 Server Actions 中是否已有對應 function？
   → 有 → 直接用
   → 沒有 → 在 auth.actions.ts 中新增

✅ Step 3: 建立 React 元件
   → 'use client' (如果需要互動)
   → import Server Action
   → 用 useState 管理 loading + error

✅ Step 4: 錯誤處理
   → 用 error-messages.ts 映射錯誤碼
   → 在 UI 顯示友善訊息

✅ Step 5: 測試
   → 正常流程
   → 錯誤流程（空欄位、錯誤密碼、網路斷線）
   → Token 過期流程
```

### 10.2 檔案新增清單

整合 Phase 0 API，你需要**新建**以下前端檔案：

```
apps/web/src/
├── lib/
│   ├── api-client.ts              ← 📄 第 2 節
│   └── error-messages.ts          ← 📄 第 7 節
│
├── features/
│   └── auth/
│       ├── actions/
│       │   └── auth.actions.ts    ← 📄 第 3 節（已有骨架，需要擴充）
│       ├── hooks/
│       │   └── useAuth.ts         ← 📄 第 5 節
│       ├── components/
│       │   ├── LoginForm.tsx      ← 📄 第 6.1 節
│       │   ├── RegisterForm.tsx   ← 類似 LoginForm，自行擴充
│       │   ├── RoleSelector.tsx   ← Onboarding 用
│       │   └── index.ts
│       └── types.ts               ← 已有
│
├── components/
│   └── Navbar.tsx                 ← 📄 第 6.3 節
│
└── app/
    ├── (auth)/
    │   ├── sign-in/page.tsx       ← 使用 LoginForm
    │   └── sign-up/page.tsx       ← 使用 RegisterForm
    ├── (dashboard)/
    │   ├── layout.tsx             ← 使用 Navbar + useAuth 檢查登入
    │   └── settings/page.tsx      ← 📄 第 6.2 節
    └── onboarding/page.tsx        ← 使用 RoleSelector
```

### 10.3 資料流完整範例（登入流程）

```
1. 使用者在 LoginForm 點擊「登入」
   ↓
2. LoginForm 呼叫 useAuth().login(email, password)
   ↓
3. useAuth 呼叫 Server Action: loginAction({ email, password })
   ↓
4. Server Action 呼叫 api-client: apiPost('/auth/login', { email, password })
   ↓
5. api-client 發送 HTTP: POST http://localhost:3000/api/v1/auth/login
   ↓
6. API Route (route.ts) 呼叫 auth.service.ts 的 login()
   ↓
7. auth.service 驗證密碼 → 生成 JWT → 回傳 { access_token, refresh_token, user }
   ↓
8. 回傳到 Server Action → 設定 httpOnly Cookie
   ↓
9. 回傳到 useAuth → 更新 state: { user, isAuthenticated: true }
   ↓
10. LoginForm 收到 success → router.push('/projects')
    ↓
11. /projects 的 layout.tsx 用 useAuth() 取得使用者資料 → 正常顯示
```

---

**有問題找大哥大 🤙 或在 Slack #dev-frontend 頻道討論**
