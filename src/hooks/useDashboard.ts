import { useState, useEffect } from "react";
import api from "@/lib/axios";

export interface TodoItem {
  project_id: string;
  project_title: string;
  milestone_id?: string;
  milestone_title?: string;
  contract_id?: string;
  amount?: number;
  due_date?: string;
  count?: number;
  status?: string;
}

export interface Todos {
  pending_quotes: TodoItem[];
  pending_approvals: TodoItem[];
  pending_releases: TodoItem[];
  pending_contracts: TodoItem[];
  pending_deliveries: TodoItem[];
  pending_payments: TodoItem[];
}

export interface ActiveProject {
  id: string;
  title: string;
  status: string;
  total_amount: number | null;
  total_milestones: number;
  completed_milestones: number;
  progress: number;
  current_milestone_title: string | null;
  next_deadline: string | null;
}

export interface ActivityItem {
  id: string;
  project_id: string;
  project_title: string;
  action: string;
  created_at: string;
  payload: Record<string, unknown> | null;
}

export interface DashboardData {
  todo_count: number;
  todos: Todos;
  active_projects: ActiveProject[];
  recent_activity: ActivityItem[];
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let retryCount = 0;

    const fetchDashboard = () => {
      api
        .get("/users/me/dashboard")
        .then((res) => {
          if (!cancelled) setData(res.data);
        })
        .catch((err) => {
          // Clerk token 可能還沒準備好 → 401，等一下重試
          if (err.response?.status === 401 && retryCount < 3) {
            retryCount++;
            setTimeout(fetchDashboard, 800 * retryCount);
            return;
          }
          if (!cancelled) setError(err.message);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    // 延遲 300ms 讓 Clerk session 有時間初始化
    const timer = setTimeout(fetchDashboard, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, []);

  return { data, loading, error };
}
