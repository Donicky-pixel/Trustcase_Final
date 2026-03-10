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
    api
      .get("/users/me/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
