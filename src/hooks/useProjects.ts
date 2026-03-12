import { useState, useEffect } from 'react';
import { createProject, publishProject, directPublishProject, updateProjectAPI } from '@/components/projects/projects.api';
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

  const editProject = async (id: string | number, payload: any) => {
    setLoading(true);
    try {
      const data = await updateProjectAPI(id, payload);
      return data;
    } catch (err: any) {
      console.error("更新草稿失敗:", err);
      throw err;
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

  return { addProject, editProject, publish, directPublish, loading };
};


// 列出專案
export const listProjects = (params?: any) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // 使用參數的特定欄位作為依賴，而非整串 JSON 字串，以提升效能
  // 或者如果參數變動頻率高，可以由外部控制 page 改變來觸發
  const paramsKey = params ? `${params.status}-${params.page}-${params.page_size}-${params.client_id}` : 'default';

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getProjects(params, controller.signal)
      .then((data) => {
        // 如果是第一頁，覆蓋資料；否則累加 (適合載入更多情境)
        const isFirstPage = !params?.page || params.page === 1;
        setProjects((prev) => (isFirstPage ? data.items : [...prev, ...data.items]));
        setTotal(data.total || 0);
        setHasMore(data.has_more || false);
      })
      .catch((err) => {
        // 忽略被取消的請求錯誤
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        console.error("抓取專案失敗:", err);
        setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      // 元件卸載或參數改變時，取消尚未完成的請求 (Axios 機制)
      controller.abort();
    };
  }, [paramsKey]);

  return { projects, loading, error, total, hasMore };
};

// 取得專案
export const useProjectDetail = (id: string | undefined) => {
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    setLoading(true);
    getProjectById(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setProject(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.code !== "ERR_CANCELED") {
          console.error("獲取專案詳情失敗:", err);
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  return { project, loading, error };
};
