# 使用者模組 (Skills / Portfolio / Settings / Talents / Community) API 操作手冊

## 📌 概述
這份文件說明了 ZiPing 新增的使用者相關 API 端點，包含技能管理、作品集、個人設定、人才庫搜尋、社群資源（MBTI 測驗、學習資源、知識庫）以及大頭貼上傳。

所有 API 端點皆位於 `http://127.0.0.1:8000/api/v1` 下，可透過 Swagger UI (`http://127.0.0.1:8000/api/docs`) 測試。

## 🔐 權限與身份驗證
所有端點均需要 Clerk JWT：
```http
Authorization: Bearer <Clerk_Session_Token>
```

---

## 🛠 技能管理 (Skills)

### 1. 列出我的技能
- **GET** `/api/v1/user_skills`

### 2. 取得指定用戶技能
- **GET** `/api/v1/user_skills/{user_id}`

### 3. 新增技能
- **POST** `/api/v1/user_skills`
- **Request Body 範例**：
```json
{
  "skill_id": "uuid-of-skill",
  "proficiency_level": 4
}
```

### 4. 刪除技能
- **DELETE** `/api/v1/user_skills/{id}`

### 5. 取得技能清單（系統預設技能列表）
- **GET** `/api/v1/skills`

---

## 📁 作品集 (Portfolio)

### 6. 取得使用者作品集
- **GET** `/api/v1/user_portfolio_items/{user_id}`

### 7. 新增作品
- **POST** `/api/v1/user_portfolio_items`
- **Request Body 範例**：
```json
{
  "title": "TrustCase MVP",
  "description": "AI 驅動的軟體交付託管平台",
  "project_url": "https://trustcase.com",
  "image_url": "https://xxx.supabase.co/storage/v1/object/...",
  "tags": ["FastAPI", "React", "Supabase"]
}
```

### 8. 更新作品
- **PATCH** `/api/v1/user_portfolio_items/{item_id}`

### 9. 刪除作品
- **DELETE** `/api/v1/user_portfolio_items/{item_id}`

---

## ⚙️ 個人設定 (Settings)

### 10. 取得服務設定
- **GET** `/api/v1/settings/service/{user_id}`

### 11. 更新服務設定
- **POST** `/api/v1/settings/service/{user_id}`

### 12. 取得通知設定
- **GET** `/api/v1/settings/notification/{user_id}`

### 13. 更新通知設定
- **POST** `/api/v1/settings/notification/{user_id}`

### 14. 取得隱私設定
- **GET** `/api/v1/settings/privacy/{user_id}`

### 15. 更新隱私設定
- **POST** `/api/v1/settings/privacy/{user_id}`

---

## 👥 人才庫 (Talents)

### 16. 搜尋人才
- **GET** `/api/v1/talents`
- **說明**：搜尋接案者列表，支援篩選。

### 17. 人才詳情
- **GET** `/api/v1/talents/{talent_id}`

---

## 🏘️ 社群資源 (Community)

### 18. 取得 MBTI 問題
- **GET** `/api/v1/community/mbti/questions`

### 19. 取得 MBTI 結果
- **GET** `/api/v1/community/mbti/results/{user_id}`

### 20. 取得 MBTI 作答進度
- **GET** `/api/v1/community/mbti/progress/{user_id}`

### 21. 儲存 MBTI 作答進度
- **POST** `/api/v1/community/mbti/progress`
- **Request Body 範例**：
```json
{
  "user_id": "user_xxx",
  "answers": { "Q1": "A", "Q2": "B", "Q3": "A" },
  "current_question": 4
}
```

### 22. 提交 MBTI 測驗
- **POST** `/api/v1/community/mbti/submit`
- **Request Body 範例**：
```json
{
  "user_id": "user_xxx",
  "answers": { "Q1": "A", "Q2": "B", ... }
}
```

### 23. 學習資源列表
- **GET** `/api/v1/community/learning`

### 24. 知識庫文章
- **GET** `/api/v1/community/knowledge`

---

## 📷 大頭貼上傳 (Upload)

### 25. 上傳大頭貼
- **POST** `/api/v1/upload/avatar/{user_id}`
- **Content-Type**：`multipart/form-data`
- **說明**：上傳至 AWS S3，回傳圖片 URL。
