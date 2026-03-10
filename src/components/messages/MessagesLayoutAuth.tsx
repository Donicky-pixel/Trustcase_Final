import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { Inbox, MessageSquare, Bell, Settings } from "lucide-react";

interface MessagesLayoutAuthProps {
  children: ReactNode;
}

const navItems = [
  // { path: "/messages", label: "收件匣", icon: Inbox },
  // { path: "/messages/threads", label: "專案討論", icon: MessageSquare },
  // { path: "/messages/notifications", label: "系統通知", icon: Bell },
  { path: "/messages/settings", label: "通知設定", icon: Settings },
];

export function MessagesLayoutAuth({ children }: MessagesLayoutAuthProps) {
  const location = useLocation();

  return (
    <AuthenticatedLayout title="訊息中心" showHeader={true}>
      {/* Sub Navigation */}
      <nav className="flex gap-1 border-b border-border mb-6">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Content */}
      {children}
    </AuthenticatedLayout>
  );
}
