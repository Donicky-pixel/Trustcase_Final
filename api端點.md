## 📁 4. 專案管理 (Project) - 12 個端點

| 方法 | 端點 | 說明 | 優先級 |
|:---|:---|:---|:---:|
| `POST` | `/api/v1/projects` | 建立專案草稿 | P0 |
| `GET` | `/api/v1/projects` | 列出專案（支援篩選、分頁） | P0 |
| `GET` | `/api/v1/projects/{projectId}` | 取得專案詳情 | P0 |
| `PATCH` | `/api/v1/projects/{projectId}` | 更新專案 | P0 |
| `DELETE` | `/api/v1/projects/{projectId}` | 刪除專案（僅草稿） | P0 |
| `POST` | `/api/v1/projects/{projectId}/publish` | 發布專案 | P0 |
| `POST` | `/api/v1/projects/{projectId}/close` | 關閉專案 | P1 |
| `POST` | `/api/v1/projects/{projectId}/assign` | 指派接案者 | P0 |
| `GET` | `/api/v1/projects/{projectId}/quotes` | 取得報價列表 | P1 |
| `POST` | `/api/v1/projects/{projectId}/quotes` | 接案者提交報價 | P1 |
| `PATCH` | `/api/v1/projects/{projectId}/quotes/{quoteId}` | 更新報價 | P1 |
| `POST` | `/api/v1/projects/{projectId}/quotes/{quoteId}/accept` | 接受報價 | P1