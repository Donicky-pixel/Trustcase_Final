// src/components/dashboard/DashboardSidebar.tsx
import { Logo } from "@/components/brand/Logo";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Users,
  UsersRound,
  MessageSquare,
  Wallet,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Brain,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface DashboardSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onSignOut: () => void;
  displayName?: string | null;
  userRole?: string | null;
  avatarUrl?: string | null;
}

type Role = "client" | "freelancer";

const mainNavItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["client", "freelancer"] },
  { icon: FileText, label: "我的案件", href: "/projects/mine", roles: ["client", "freelancer"] },
  { icon: Search, label: "案件大廳", href: "/projects/browse", roles: ["client", "freelancer"] },
  { icon: Users, label: "組隊大廳", href: "/lobby/browse", roles: ["freelancer"] },
  { icon: UsersRound, label: "我的隊伍", href: "/teams", roles: ["freelancer"] },
  { icon: MessageSquare, label: "訊息中心", href: "/messages", roles: ["client", "freelancer"] },
  { icon: Wallet, label: "金流", href: "/finance/overview", roles: ["client", "freelancer"] },
  { icon: Brain, label: "社群資源", href: "/community", roles: ["client", "freelancer"] },
];

const secondaryNavItems = [
  { icon: Settings, label: "設定", href: "/profile/settings" },
];

export function DashboardSidebar({
  isCollapsed,
  onToggle,
  onSignOut,
  displayName,
  userRole,
  avatarUrl,
}: DashboardSidebarProps) {
  const location = useLocation();
  const role = (userRole as Role) || "client";

  const filteredMainNavItems = mainNavItems.filter((item) => item.roles.includes(role));

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-white border-r border-gray-200 transition-all duration-300 flex flex-col",
        isCollapsed ? "w-[72px]" : "w-[280px]"
      )}
    >
      {/* Logo Header */}
      <div className="relative h-16 border-b border-gray-100 px-3 flex items-center">
        <Link
          to="/"
          className={cn(
            "flex items-center rounded-lg transition-colors",
            isCollapsed ? "justify-center w-full" : "gap-2"
          )}
        >
          {isCollapsed ? (
            <img src="/logo1.png" alt="logo" className="h-9 w-9 object-contain" />
          ) : (
            <Logo variant="full" height={100} />
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}

          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 text-gray-500"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>


      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {filteredMainNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                    isActive
                      ? "bg-primary-50 text-primary-600 font-medium"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <item.icon size={20} />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="my-4 border-t border-gray-100" />
        <ul className="space-y-1">
          {secondaryNavItems.map((item) => (
            <li key={item.href}>
              <Link
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-gray-600 hover:bg-gray-50",
                  location.pathname === item.href && "bg-primary-50 text-primary-600"
                )}
              >
                <item.icon size={20} />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* 🛠️ User Section 修正區 */}
      <div className="border-t border-gray-100 p-4 bg-gray-50/50">
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <Avatar className="w-9 h-9 border border-gray-200">
            <AvatarImage src={avatarUrl || undefined} className="object-cover" />
            <AvatarFallback className="bg-primary-100 text-primary-600 font-semibold">
              {(displayName || "U").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {displayName || "讀取中..."}
              </p>
              <button
                onClick={onSignOut}
                className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1 mt-0.5"
              >
                <LogOut size={12} />
                登出系統
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
