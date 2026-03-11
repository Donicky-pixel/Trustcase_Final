import { useState } from "react";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardMobileNav } from "./DashboardMobileNav";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { profile, user, isLoading, signOut } = useAuth(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">資料載入中...</p>
      </div>
    );
  }


  // 🛠️ 修正邏輯：優先使用資料庫中的 display_name
  const nameToShow = profile?.display_name || user?.fullName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "載入中...";
<<<<<<< HEAD
  const avatarUrl = profile?.avatar_url || user?.imageUrl || undefined;
=======
>>>>>>> origin/trustcase_dev_v2

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="hidden lg:block">
        <DashboardSidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onSignOut={signOut}
          displayName={nameToShow}
          userRole={profile?.role}
<<<<<<< HEAD
          avatarUrl={avatarUrl}
=======
          avatarUrl={profile?.avatar_url}
>>>>>>> origin/trustcase_dev_v2
        />
      </div>

      <main
        className={cn(
          "transition-all duration-300 pb-20 lg:pb-0",
          isSidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[280px]"
        )}
      >
        {children}
      </main>

      <DashboardMobileNav />
    </div>
  );
}