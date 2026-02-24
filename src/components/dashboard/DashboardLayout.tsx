import { useState } from "react";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardMobileNav } from "./DashboardMobileNav";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth"; // 直接在 Layout 使用

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  // 讓 Layout 成為唯一的守門員
  const { profile, user, isLoading, signOut } = useAuth(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // 1. 處理全域 Loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium animate-pulse">TrustCase 正在安全載入資料...</p>
      </div>
    );
  }

  // 2. 如果沒登入且 Loading 結束，user 會是 null (useAuth 會自動處理跳轉，這裡不渲染)
  if (!user) return null;

  // 決定顯示名稱邏輯
  const displayName = profile?.display_name || user.email?.split("@")[0] || "使用者";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onSignOut={signOut}
          displayName={displayName}
        />
      </div>

      {/* Main Content Area */}
      <main
        className={cn(
          "transition-all duration-300 pb-20 lg:pb-0 min-h-screen",
          isSidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[280px]"
        )}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <DashboardMobileNav />
    </div>
  );
}