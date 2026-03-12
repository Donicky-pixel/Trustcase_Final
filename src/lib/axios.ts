// src/lib/axios.ts
import axios from 'axios';

const api = axios.create({
  // baseURL: import.meta.env.VITE_API_BASE_URL + "/api/v1",
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
  timeout: 60000, 
});

// 攔截器：在請求送出前，自動從 Clerk 抓取最新 Token
api.interceptors.request.use(async (config) => {
  try {
    // 從 window 取得 Clerk 實例 (Clerk 注入在瀏覽器全域)
    const token = await window.Clerk?.session?.getToken(); 
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error("Clerk Token 注入攔截器失敗", error);
  }
  return config;
});

export default api;