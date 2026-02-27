# TrustCase

這是一個基於 Vite + React + TypeScript 所建置的現代化專案。
後端搭配 FastAPI 與 Supabase 構建，致力於提供一個穩定、高效的人才媒合平台。

## 技術堆疊 (Tech Stack)

### 前端 (Frontend)
- **核心框架:** React 18
- **建置工具:** Vite
- **型別檢查:** TypeScript
- **UI 元件庫:** [shadcn/ui](https://ui.shadcn.com/) + Radix UI
- **樣式工具:** Tailwind CSS + Tailwind Merge
- **狀態管理:** Zustand
- **資料獲取:** 原生 Fetch API 封裝 (搭配 Custom Hooks)

### 後端與資料庫 (Backend & Database)
- **API 框架:** FastAPI (Python)
- **BaaS 平台:** Supabase (PostgreSQL, Authentication, Storage)

---

## 🚀 專案啟動指南

確保您的開發環境已安裝 Node.js 與 npm (建議使用 nvm 管理版本)。

### 選項一：只啟動前端 (使用現有線上 API 或 Mock Data)
如果只需測試前端畫面，請確認 `.env` 無需或指向正確的遠端 API：

```bash
# 1. 複製專案
git clone <YOUR_GIT_URL>

# 2. 進入專案資料夾
cd trustcase

# 3. 安裝前端套件
npm install

# 4. 啟動前端開發伺服器
npm run dev
```

### 選項二：完整啟動前後端 (Full-Stack Dev)
若要完整測試 API 呼叫，您需要同時啟動 FastAPI 後端。專案根目錄已包含後端所需的環境配置檔 (`requirements.txt`, `pyproject.toml`)。

**開啟兩個終端機視窗：**

#### 終端機 1 - 啟動 FastAPI 後端
```bash
# 1. 確認位於專案根目錄
cd trustcase

# 2. 安裝 Python 依賴套件 (推薦使用 uv 或 pip)
# 如果使用 pip：
pip install -r requirements.txt
# 或者如果您使用 uv 管理器：
uv sync

# 3. 進入後端子資料夾並啟動伺服器 (將運行於 port 8000)
cd app
uvicorn trustcase_api.main:app --reload --port 8000
```

#### 終端機 2 - 啟動 React 前端
```bash
# 1. 確認位於專案根目錄
cd trustcase

# 2. 安裝與啟動前端
npm install
npm run dev
```

---

## 📁 前端 API 架構 (3-Tier API Architecture)

為了解決邏輯耦合度高的問題，我們採用了業界推薦的「三層式架構」來管理前後端的 API 溝通。

### **1. 基礎配置層 (Base Configuration)**
- **路徑:** `src/lib/api-client.ts`
- **職責:** 負責封裝 `fetch` 或 `axios`，集中管理 `baseURL`、`headers` (包含 Token 的攜帶)，以及全域的錯誤攔截與處理。

### **2. 請求邏輯層 (Request Services)**
- **路徑:** `src/api/*.api.ts`
- **職責:** 將各個模組 (例如 profile, settings, talents) 的 API 網址以及請求參數進行整理與封裝。元件不需要關心實際的 API 路徑是什麼。
- **範例:** `profileApi.getProfile(id)`、`talentsApi.getTalents(skip, limit)` 等。

### **3. 資料獲取層 (Custom Hooks)**
- **路徑:** `src/hooks/use*.ts` (例如 `useProfileEdit`, `useSettings`, `useTalents`)
- **職責:** 提供狀態管理 (如 `isLoading`, `isSaving`, `error` ) 以及資料操作函式。UI 元件只需呼叫 Custom Hook 取得資料與函式即可，達到 UI 與商業邏輯抽離的目的。

---

## 🛠 開發相關指令

- `npm run dev`：啟動具備 Hot-Reload 的本地開發伺服器
- `npm run build`：將應用程式打包為 Production 版本 (輸出至 `dist/`)
- `npm run preview`：在本地預覽 Production 的打包結果
- `npm run lint`：執行 ESLint 程式碼檢查
- `npx tsc --noEmit`：執行 TypeScript 型別檢查而不輸出編譯檔案
