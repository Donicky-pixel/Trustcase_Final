import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LobbyRoomLayoutProps {
  children: React.ReactNode;
  roomName?: string;
  backLink?: string;
  backLabel?: string;
}

export function LobbyRoomLayout({
  children,
  roomName,
  backLink = "/lobby/browse",
  backLabel = "返回組隊大廳",
}: LobbyRoomLayoutProps) {
  const { user, profile, isLoading, signOut } = useAuth(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const displayName = profile?.display_name || user?.fullName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || null;
  const avatarUrl = profile?.avatar_url || user?.imageUrl || undefined;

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
          avatarUrl={avatarUrl}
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
          {/* Back Button */}
          <div className="mb-4">
            <Button variant="ghost" size="sm" asChild className="gap-1 text-gray-500 hover:text-gray-900 -ml-2">
              <Link to={backLink}>
                <ArrowLeft className="w-4 h-4" />
                {backLabel}
              </Link>
            </Button>
          </div>

          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <DashboardMobileNav />
    </div>
  );
}
