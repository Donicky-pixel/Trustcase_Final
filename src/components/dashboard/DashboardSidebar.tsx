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
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onSignOut: () => void;
  displayName?: string | null;
}

type Role = "client" | "freelancer";

type NavItem = {
  icon: any;
  label: string;
  href: string;
  roles: Role[];
};

const mainNavItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["client", "freelancer"] },
  { icon: FileText, label: "我的案件", href: "/projects/mine", roles: ["client", "freelancer"] },

  // 只有接案者才會看到
  { icon: Users, label: "組隊大廳", href: "/lobby/browse", roles: ["freelancer"] },
  { icon: UsersRound, label: "我的隊伍", href: "/teams", roles: ["freelancer"] },

  { icon: MessageSquare, label: "訊息中心", href: "/messages", roles: ["client", "freelancer"] },
  { icon: Wallet, label: "金流", href: "/finance/overview", roles: ["client", "freelancer"] },
  { icon: Brain, label: "社群資源", href: "/community", roles: ["client", "freelancer"] },
];


// const mainNavItems = [
//   { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
//   { icon: FileText, label: "我的案件", href: "/projects/mine" },
//   { icon: Users, label: "組隊大廳", href: "/lobby/browse" },
//   { icon: UsersRound, label: "我的隊伍", href: "/teams" },
//   { icon: MessageSquare, label: "訊息中心", href: "/messages" },
//   { icon:Wallet, label: "金流", href: "/finance/overview" },
//   { icon: Brain, label: "社群資源", href: "/community" },
// ];

const secondaryNavItems = [
  // { icon: User, label: "個人資料", href: "/profile/edit" },
  { icon: Settings, label: "設定", href: "/profile/settings" },
];

export function DashboardSidebar({
  isCollapsed,
  onToggle,
  onSignOut,
  displayName,
}: DashboardSidebarProps) {
  const location = useLocation();
  const role = (localStorage.getItem("role") as Role) ?? "client";
  const filteredMainNavItems = mainNavItems.filter(item => item.roles.includes(role));
  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar-background border-r border-sidebar-border transition-all duration-300 flex flex-col",
        isCollapsed ? "w-[72px]" : "w-[280px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-primary-foreground font-bold text-lg">T</span>
          </div>
          {!isCollapsed && (
            <span className="font-bold text-xl text-gray-900">TrustCase</span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-8 w-8 text-gray-500 hover:text-gray-900"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      {/* Main Navigation */}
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
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  )}
                >
                  <item.icon size={20} className="flex-shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="my-4 border-t border-sidebar-border" />

        <ul className="space-y-1">
          {secondaryNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  )}
                >
                  <item.icon size={20} className="flex-shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Section */}
      <div className="border-t border-sidebar-border p-3">
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
            <User size={18} className="text-primary-600" />
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {displayName || "用戶"}
              </p>
              <button
                onClick={onSignOut}
                className="text-xs text-gray-500 hover:text-error flex items-center gap-1"
              >
                <LogOut size={12} />
                登出
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
