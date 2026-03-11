// src/components/projects/projects.api.ts
import api from '@/lib/axios';


// 建立專案 (按下：儲存草稿)
export const createProject = async (payload: any) => {
  const response = await api.post('/projects', payload);
  return response.data; // 只回傳後端給的 JSON 資料
};

// 列出專案
<<<<<<< HEAD
export const getProjects = async (params?: any, signal?: AbortSignal) => {
  // 將 params 與 signal 傳入 axios 的 config 中
  const response = await api.get('/projects', { params, signal });
=======
export const getProjects = async (params?: any) => {
  // 將 params 傳入 axios 的 config 中
  const response = await api.get('/projects', { params });
>>>>>>> origin/trustcase_dev_v2
  return response.data; // 返回後端回傳的 JSON 資料
};

// 取得專案
<<<<<<< HEAD
export const getProjectById = async (id: string | number, signal?: AbortSignal) => {
  const response = await api.get(`/projects/${id}`, { signal });
=======
export const getProjectById = async (id: string | number) => {
  const response = await api.get(`/projects/${id}`);
>>>>>>> origin/trustcase_dev_v2
  return response.data;
};

// 發布專案 (按下：確認發布)
export const publishProject = async (id: string | number) => {
  // 這裡必須用 ` (反引號) 才能解析 ${id} 變數
  const response = await api.post(`/projects/${id}/publish`);
  return response.data;
};

// 建立並直接發布案件 
export const directPublishProject = async (payload: any) => {
  const response = await api.post('/projects/direct-publish', payload);
  return response.data;
};