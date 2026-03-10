import { Link } from "react-router-dom";
import {
  Mail,
  CheckCircle,
  Wallet,
  Package,
  DollarSign,
  FileSignature,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Database } from "@/integrations/supabase/types";
import type { Todos, TodoItem } from "@/hooks/useDashboard";

type UserRole = Database["public"]["Enums"]["user_role"];

interface TodoSection {
  id: string;
  icon: React.ElementType;
  label: string;
  items: TodoItem[];
  getHref: (item: TodoItem) => string;
  getTitle: (item: TodoItem) => string;
}

function buildClientSections(todos: Todos): TodoSection[] {
  const sections: TodoSection[] = [];

  if (todos.pending_quotes.length > 0) {
    sections.push({
      id: "quotes",
      icon: Mail,
      label: "待回覆投標",
      items: todos.pending_quotes,
      getHref: (item) => `/projects/${item.project_id}/room/candidates`,
      getTitle: (item) => `${item.project_title} - 收到 ${item.count} 個新投標`,
    });
  }

  if (todos.pending_approvals.length > 0) {
    sections.push({
      id: "approvals",
      icon: CheckCircle,
      label: "待驗收",
      items: todos.pending_approvals,
      getHref: (item) => `/projects/${item.project_id}/room/milestones`,
      getTitle: (item) => `${item.project_title} - ${item.milestone_title} 待驗收`,
    });
  }

  if (todos.pending_releases.length > 0) {
    sections.push({
      id: "releases",
      icon: Wallet,
      label: "待放款",
      items: todos.pending_releases,
      getHref: (item) => `/projects/${item.project_id}/room/milestones`,
      getTitle: (item) => `${item.project_title} - ${item.milestone_title} 待放款 NT$ ${item.amount?.toLocaleString() ?? ""}`,
    });
  }

  if (todos.pending_contracts.length > 0) {
    sections.push({
      id: "contracts",
      icon: FileSignature,
      label: "待簽合約",
      items: todos.pending_contracts,
      getHref: (item) => `/projects/${item.project_id}/room/contract`,
      getTitle: (item) => `${item.project_title} - 合約待簽署`,
    });
  }

  return sections;
}

function buildFreelancerSections(todos: Todos): TodoSection[] {
  const sections: TodoSection[] = [];

  if (todos.pending_deliveries.length > 0) {
    sections.push({
      id: "deliveries",
      icon: Package,
      label: "待交付",
      items: todos.pending_deliveries,
      getHref: (item) => `/projects/${item.project_id}/room/milestones`,
      getTitle: (item) => {
        const due = item.due_date ? ` (截止：${item.due_date})` : "";
        return `${item.project_title} - ${item.milestone_title}${due}`;
      },
    });
  }

  if (todos.pending_payments.length > 0) {
    sections.push({
      id: "payments",
      icon: DollarSign,
      label: "待請款",
      items: todos.pending_payments,
      getHref: (item) => `/projects/${item.project_id}/room/milestones`,
      getTitle: (item) => `${item.project_title} - ${item.milestone_title} 已驗收可請款`,
    });
  }

  if (todos.pending_contracts.length > 0) {
    sections.push({
      id: "contracts",
      icon: FileSignature,
      label: "待簽合約",
      items: todos.pending_contracts,
      getHref: (item) => `/projects/${item.project_id}/room/contract`,
      getTitle: (item) => `${item.project_title} - 合約待簽署`,
    });
  }

  return sections;
}

interface TodoListProps {
  role: UserRole;
  todos: Todos | null;
  loading: boolean;
}

export function TodoList({ role, todos, loading }: TodoListProps) {
  if (loading || !todos) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">待辦清單</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  const sections = role === "client"
    ? buildClientSections(todos)
    : buildFreelancerSections(todos);

  if (sections.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">待辦清單</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">太棒了！目前沒有待處理事項</p>
            <Link
              to={role === "client" ? "/projects/create" : "/projects/browse"}
              className="text-primary-600 hover:underline"
            >
              {role === "client" ? "發布新案件 →" : "瀏覽案件 →"}
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">待辦清單</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary-600" />
                  <span className="font-medium text-gray-900">{section.label}</span>
                </div>
                <span className="text-sm text-gray-500">{section.items.length} 則</span>
              </div>
              <div className="divide-y divide-border">
                {section.items.map((item, idx) => (
                  <Link
                    key={item.milestone_id || item.contract_id || item.project_id + idx}
                    to={section.getHref(item)}
                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-sm text-gray-700">{section.getTitle(item)}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
