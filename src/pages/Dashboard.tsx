import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { TodoList } from "@/components/dashboard/TodoList";
import { SystemAlerts } from "@/components/dashboard/SystemAlerts";
import { ActiveProjects } from "@/components/dashboard/ActiveProjects";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export default function Dashboard() {
  const { user, profile, isLoading, signOut } = useAuth(true);

  useEffect(() => {
    document.title = "Dashboard - TrustCase";
  }, []);

  const userRole = profile?.role || "client";
  const displayName = profile?.display_name || user?.email?.split("@")[0] || null;

  // Calculate total todos (mock count for now)
  const todoCount = userRole === "client" ? 6 : 10;

  return (
    <DashboardLayout
      isLoading={isLoading}
      displayName={displayName}
      onSignOut={signOut}
    >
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
