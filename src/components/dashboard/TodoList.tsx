import { Link } from "react-router-dom";
import {
  Mail,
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
      { title: "電商後台開發 - 收到 2 個新投標", href: "/dashboard/projects/1/bids", time: "2小時前" },
      { title: "Logo 設計專案 - 收到 1 個新投標", href: "/dashboard/projects/2/bids", time: "5小時前" },
    ],
  },
  {
    id: "review",
    type: "待驗收",
    icon: CheckCircle,
    label: "待驗收",
    count: 2,
    items: [
      { title: "APP UI 設計 - M2 待驗收", href: "/dashboard/projects/3/milestones", time: "1天前" },
    ],
  },
  {
    id: "payment",
    type: "待放款",
    icon: Wallet,
    label: "待放款",
    count: 1,
    items: [
      { title: "網站重構 - M1 待放款", href: "/dashboard/projects/4/milestones", time: "3天前" },
    ],
  },
];

// Mock data for freelancer
const freelancerTodos: TodoItem[] = [
  {
    id: "recommended",
    type: "推薦案件",
    icon: Target,
    label: "推薦案件",
    count: 5,
    items: [
      { title: "有 5 個適合你的新案件", href: "/explore/projects", time: "剛剛" },
    ],
  },
  {
    id: "deliver",
    type: "待交付",
    icon: Package,
    label: "待交付",
    count: 2,
    items: [
      { title: "電商後台 - M3 將於 3 天後到期", href: "/dashboard/projects/1/milestones", time: "即將到期" },
    ],
  },
  {
    id: "claim",
    type: "待請款",
    icon: DollarSign,
    label: "待請款",
    count: 1,
    items: [
      { title: "Logo 設計 - M2 已驗收可請款", href: "/dashboard/projects/2/claim", time: "2天前" },
    ],
  },
  {
    id: "team-invite",
    type: "組隊邀請",
    icon: Users,
    label: "組隊邀請",
    count: 2,
    items: [
      { title: "收到 2 個組隊邀請", href: "/dashboard/teams/invites", time: "1小時前" },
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
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">待辦清單</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">✨ 太棒了！目前沒有待處理事項</p>
            <Link
              to={role === "client" ? "/dashboard/projects/new" : "/explore/projects"}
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
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
