import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { TodoList } from "@/components/dashboard/TodoList";
import { SystemAlerts } from "@/components/dashboard/SystemAlerts";
import { ActiveProjects } from "@/components/dashboard/ActiveProjects";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export default function Dashboard() {
  const { user, profile, isLoading: authLoading } = useAuth(true);
  const { data: dashboard, loading: dashLoading } = useDashboard();

  useEffect(() => {
    document.title = "控制台 - TrustCase";
  }, []);

  const displayName = profile?.display_name || user?.fullName || "載入中...";
  const userRole = (profile?.role === "freelancer") ? "freelancer" : "client";

  if (authLoading) {
    return <div className="flex items-center justify-center h-screen">載入中...</div>;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <WelcomeBanner
          displayName={displayName}
          role={userRole}
          todoCount={dashboard?.todo_count ?? 0}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TodoList role={userRole} todos={dashboard?.todos ?? null} loading={dashLoading} />
          </div>
          <div className="lg:col-span-1">
            <SystemAlerts role={userRole} profile={profile} />
          </div>
        </div>

        <ActiveProjects projects={dashboard?.active_projects ?? []} loading={dashLoading} />

        <ActivityFeed activities={dashboard?.recent_activity ?? []} loading={dashLoading} />
      </div>
    </DashboardLayout>
  );
}
