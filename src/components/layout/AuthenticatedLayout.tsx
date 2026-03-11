import { useState } from "react";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  showHeader?: boolean;
}

export function AuthenticatedLayout({
  children,
  title,
  subtitle,
  actions,
  showHeader = true,
}: AuthenticatedLayoutProps) {
  const { user, profile, isLoading, signOut } = useAuth(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const displayName = profile?.display_name || user?.fullName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || null;
<<<<<<< HEAD
  const avatarUrl = profile?.avatar_url || user?.imageUrl || undefined;
=======
>>>>>>> origin/trustcase_dev_v2

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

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
<<<<<<< HEAD
          avatarUrl={avatarUrl}
=======
          avatarUrl={profile?.avatar_url}
>>>>>>> origin/trustcase_dev_v2
        />
      </div>

      {/* Main Content */}
      <main
        className={cn(
          "transition-all duration-300 pb-20 lg:pb-0",
          isSidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[280px]"
        )}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 lg:py-8">
          {/* Page Header */}
          {showHeader && (title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                {title && <h1 className="text-2xl font-bold text-gray-900">{title}</h1>}
                {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
              </div>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <DashboardMobileNav />
    </div>
  );
}
