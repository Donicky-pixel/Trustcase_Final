import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Receipt,
  CreditCard,
  FileText
} from "lucide-react";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useAuth } from "@/hooks/useAuth";

interface FinanceLayoutProps {
  children: ReactNode;
  title?: string;
}

const navItems = [
  { path: "/finance/overview", label: "金流總覽", icon: LayoutDashboard },
  { path: "/finance/transactions", label: "交易紀錄", icon: Receipt },
  { path: "/finance/accounts", label: "帳戶設定", icon: CreditCard },
  { path: "/finance/reports", label: "報表中心", icon: FileText },
];

export function FinanceLayout({ children, title }: FinanceLayoutProps) {
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user, profile, signOut } = useAuth(true);
  const displayName = profile?.display_name || user?.fullName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || null;
  const avatarUrl = profile?.avatar_url || user?.imageUrl || undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onSignOut={signOut}
          displayName={displayName}
          userRole={profile?.role}
          avatarUrl={avatarUrl}
        />
      </div>

      <main
        className={cn(
          "transition-all duration-300 pb-20 lg:pb-0",
          isSidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[280px]"
        )}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 lg:py-8">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-foreground">
                {title || "金流管理"}
              </h1>
            </div>

            {/* Sub Navigation */}
            <nav className="flex gap-1 border-b border-border">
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
            <div>{children}</div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <DashboardMobileNav />
    </div>
  );
}
