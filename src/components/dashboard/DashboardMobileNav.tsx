import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Users,
  MessageSquare,
  User,
} from "lucide-react";

const mobileNavItems = [
  { icon: LayoutDashboard, label: "首頁", href: "/dashboard" },
  { icon: FileText, label: "案件", href: "/projects/mine" },
  { icon: Users, label: "組隊", href: "/lobby/browse" },
  { icon: MessageSquare, label: "訊息", href: "/messages" },
  { icon: User, label: "我的", href: "/profile/edit" },
];

export function DashboardMobileNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background border-t border-border lg:hidden">
      <div className="flex items-center justify-around h-16">
        {mobileNavItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 min-w-[64px]",
                isActive ? "text-primary-600" : "text-gray-500"
              )}
            >
              <item.icon size={20} />
              <span className="text-xs">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
