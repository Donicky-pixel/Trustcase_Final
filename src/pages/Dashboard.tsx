import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
<<<<<<< HEAD
import { useDashboard } from "@/hooks/useDashboard";
=======
>>>>>>> origin/trustcase_dev_v2
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { TodoList } from "@/components/dashboard/TodoList";
import { SystemAlerts } from "@/components/dashboard/SystemAlerts";
import { ActiveProjects } from "@/components/dashboard/ActiveProjects";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export default function Dashboard() {
<<<<<<< HEAD
  const { user, profile, isLoading: authLoading } = useAuth(true);
  const { data: dashboard, loading: dashLoading } = useDashboard();
=======
  const { user, profile, isLoading } = useAuth(true);
>>>>>>> origin/trustcase_dev_v2

  useEffect(() => {
    document.title = "控制台 - TrustCase";
  }, []);

<<<<<<< HEAD
  const displayName = profile?.display_name || user?.fullName || "載入中...";
  const userRole = (profile?.role === "freelancer") ? "freelancer" : "client";

  if (authLoading) {
=======
  // 1. 取得名稱：如果 profile 還沒好，就先顯示「載入中」
  const displayName = profile?.display_name || user?.fullName || "載入中...";

  // 2. 處理 Role 型別：確保符合 TodoList 等組件要求的 "client" | "freelancer"
  const userRole = (profile?.role === "freelancer") ? "freelancer" : "client";

  const todoCount = userRole === "client" ? 6 : 10;

  // 如果還在讀取中，可以選擇顯示簡單的 Loading
  if (isLoading) {
>>>>>>> origin/trustcase_dev_v2
    return <div className="flex items-center justify-center h-screen">載入中...</div>;
  }

  return (
<<<<<<< HEAD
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
=======
    // 💡 修正點：移除引起紅字的 Props，讓 DashboardLayout 保持最單純的狀態
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <WelcomeBanner
          displayName={displayName}
          role={userRole}
          todoCount={todoCount}
        />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Todo List */}
          <div className="lg:col-span-2">
            <TodoList role={userRole} />
          </div>

          {/* Right Column - System Alerts */}
          <div className="lg:col-span-1">
            <SystemAlerts role={userRole} />
          </div>
        </div>

        {/* Active Projects */}
        <ActiveProjects maxItems={3} />

        {/* Activity Feed */}
        <ActivityFeed />
      </div>
    </DashboardLayout>
  );
}
>>>>>>> origin/trustcase_dev_v2
