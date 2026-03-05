import { useState, useEffect } from 'react';
import { createProject, publishProject, directPublishProject  } from '@/components/projects/projects.api';
import { getProjects, getProjectById } from '@/components/projects/projects.api';
import api from "@/lib/axios"; // 確保是用你定義攔截器的那個 api


// 建立專案 (按下：儲存草稿)
// 發布專案 (按下：確認發布)
export const postProject = () => {
  const [loading, setLoading] = useState(false);

  const addProject = async (payload: any) => {
    setLoading(true);
    try {
      // 呼叫 API 服務
      const data = await createProject(payload);
      return data;
    } catch (err: any) {
      console.error("Hook 層報錯:", err.response?.data || err.message);
      throw err; // 拋出錯誤讓 UI 層的 toast 能顯示詳細原因
    } finally {
      setLoading(false);
    }
  };

  const publish = async (id: string | number) => {
    setLoading(true);
    try {
      return await publishProject(id);
    } finally {
      setLoading(false);
    }
  };

  // 新增：直接發布功能
  const directPublish = async (payload: any) => {
    setLoading(true);
    try {
      const data = await directPublishProject(payload);
      return data;
    } catch (err: any) {
      console.error("直接發布失敗:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addProject, publish, directPublish, loading };
};


// 列出專案
export const listProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProjects()
      .then((data) => {
        // 重點：後端回傳的是 { items: [...], total: 10, ... }
        // 所以這裡要設為 data.items 而不是整個 data
        setProjects(data.items || []);
      })
      .catch((err) => console.error("抓取失敗", err))
      .finally(() => setLoading(false));
  }, []);
  return { projects, loading };
};

// 取得專案
export const useProjectDetail = (id: string | undefined) => {
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    getProjectById(id)
      .then((data) => {
        // 後端取得專案詳情通常直接回傳該物件
        setProject(data);
      })
      .catch((err) => {
        console.error("獲取專案詳情失敗:", err);
        setError(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  return { project, loading, error };
};
