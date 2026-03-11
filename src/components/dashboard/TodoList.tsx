import { Link } from "react-router-dom";
import {
  Mail,
<<<<<<< HEAD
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
=======
  FileSignature,
  CheckCircle,
  Wallet,
  AlertTriangle,
  Target,
  Send,
  Package,
  DollarSign,
  Users,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Database } from "@/integrations/supabase/types";

type UserRole = Database["public"]["Enums"]["user_role"];

interface TodoItem {
  id: string;
  type: string;
  icon: React.ElementType;
  label: string;
  count: number;
  items: { title: string; href: string; time: string }[];
}

// Mock data for client
const clientTodos: TodoItem[] = [
  {
    id: "bids",
    type: "待回覆投標",
    icon: Mail,
    label: "待回覆投標",
    count: 3,
    items: [
      { title: "電商後台開發 - 收到 2 個新投標", href: "/projects/1/room/candidates", time: "2小時前" },
      { title: "Logo 設計專案 - 收到 1 個新投標", href: "/projects/2/room/candidates", time: "5小時前" },
    ],
  },
  {
    id: "review",
    type: "待驗收",
    icon: CheckCircle,
    label: "待驗收",
    count: 2,
    items: [
      { title: "APP UI 設計 - M2 待驗收", href: "/projects/3/room/milestones", time: "1天前" },
    ],
  },
  {
    id: "payment",
    type: "待放款",
    icon: Wallet,
    label: "待放款",
    count: 1,
    items: [
      { title: "網站重構 - M1 待放款", href: "/projects/4/room/milestones", time: "3天前" },
    ],
  },
];

// Mock data for freelancer
const freelancerTodos: TodoItem[] = [
  
  {
    id: "deliver",
    type: "待交付",
    icon: Package,
    label: "待交付",
    count: 2,
    items: [
      { title: "電商後台 - M3 將於 3 天後到期", href: "/projects/1/room/milestones", time: "即將到期" },
    ],
  },
  {
    id: "claim",
    type: "待請款",
    icon: DollarSign,
    label: "待請款",
    count: 1,
    items: [
      { title: "Logo 設計 - M2 已驗收可請款", href: "/finance/overview", time: "2天前" },
    ],
  },
  {
    id: "team-invite",
    type: "組隊邀請",
    icon: Users,
    label: "組隊邀請",
    count: 2,
    items: [
      { title: "收到 2 個組隊邀請", href: "/teams", time: "1小時前" },
    ],
  },
];

interface TodoListProps {
  role: UserRole;
}

export function TodoList({ role }: TodoListProps) {
  const todos = role === "client" ? clientTodos : freelancerTodos;
  const totalCount = todos.reduce((sum, t) => sum + t.count, 0);

  if (totalCount === 0) {
>>>>>>> origin/trustcase_dev_v2
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">待辦清單</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
<<<<<<< HEAD
            <p className="text-gray-500 mb-4">太棒了！目前沒有待處理事項</p>
=======
            <p className="text-gray-500 mb-4">✨ 太棒了！目前沒有待處理事項</p>
>>>>>>> origin/trustcase_dev_v2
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
<<<<<<< HEAD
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
=======
        {todos.map((todo) => {
          if (todo.count === 0) return null;
          const Icon = todo.icon;
          return (
            <div key={todo.id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary-600" />
                  <span className="font-medium text-gray-900">{todo.label}</span>
                </div>
                <span className="text-sm text-gray-500">{todo.count} 則</span>
              </div>
              <div className="divide-y divide-border">
                {todo.items.map((item, idx) => (
                  <Link
                    key={idx}
                    to={item.href}
                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-sm text-gray-700">{item.title}</span>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{item.time}</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </Link>
                ))}
              </div>
              <Link
                to={todo.items[0]?.href || "#"}
                className="block px-4 py-2 text-right text-sm text-primary-600 hover:bg-primary-50 transition-colors"
              >
                查看全部 →
              </Link>
>>>>>>> origin/trustcase_dev_v2
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
