import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { useAuth } from "@/hooks/useAuth";
import { ReactNode } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { User, Trophy, BarChart3, Shield, ShieldCheck, LineChart, Settings as SettingsIcon, Settings } from "lucide-react";

interface ProfileLayoutAuthProps {
  children: ReactNode;
  title: string;
}

type Role = "client" | "freelancer";

const navItems = [
  { icon: User, label: "個人資料", href: "/profile/edit", roles: ["client", "freelancer"] as Role[] },
  { icon: Shield, label: "KYC 驗證", href: "/profile/kyc", roles: ["client", "freelancer"] as Role[] },

  // ✅ 只有 freelancer
  { icon: BarChart3, label: "戰績", href: "/profile/stats", roles: ["freelancer"] as Role[] },
  { icon: Trophy, label: "我的排名", href: "/profile/leaderboard", roles: ["freelancer"] as Role[] },

  { icon: Settings, label: "設定", href: "/profile/settings", roles: ["client", "freelancer"] as Role[] },
];

export function ProfileLayoutAuth({ children, title }: ProfileLayoutAuthProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useAuth();

  const role = (profile?.role as Role) || "client";
  const visibleNavItems = navItems.filter(item => item.roles.includes(role));



  // 💡 取得當前身分資訊
  const isFreelancer = profile?.role === "freelancer";

  // 根據當前路徑決定 Tabs 的預設值
  const getCurrentTab = () => {
    const path = location.pathname;
    if (path.includes("/profile/settings")) return "settings";
    if (path.includes("/profile/kyc")) return "kyc";
    if (path.includes("/profile/performance")) return "performance";
    if (path.includes("/profile/ranking")) return "ranking";
    return "profile";
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        </div>

        <Tabs value={getCurrentTab()} className="w-full" onValueChange={(value) => {
          if (value === "profile") navigate("/profile");
          if (value === "kyc") navigate("/profile/kyc");
          if (value === "settings") navigate("/profile/settings");
          if (value === "performance") navigate("/profile/performance");
          if (value === "ranking") navigate("/profile/ranking");
        }}>
          <TabsList className="mb-8 bg-transparent border-b border-gray-200 w-full justify-start rounded-none h-auto p-0 gap-8">
            <TabsTrigger
              value="profile"
              className="data-[state=active]:border-primary-600 data-[state=active]:text-primary-600 border-b-2 border-transparent rounded-none bg-transparent px-0 pb-4 h-auto shadow-none text-gray-500 hover:text-gray-700 transition-all gap-2"
            >
              <User size={18} /> 個人資料
            </TabsTrigger>

            <TabsTrigger
              value="kyc"
              className="data-[state=active]:border-primary-600 data-[state=active]:text-primary-600 border-b-2 border-transparent rounded-none bg-transparent px-0 pb-4 h-auto shadow-none text-gray-500 hover:text-gray-700 transition-all gap-2"
            >
              <ShieldCheck size={18} /> KYC 驗證
            </TabsTrigger>

            {/* 💡 修正點：只有接案者才顯示戰績與排名 */}
            {isFreelancer && (
              <>
                <TabsTrigger
                  value="performance"
                  className="data-[state=active]:border-primary-600 data-[state=active]:text-primary-600 border-b-2 border-transparent rounded-none bg-transparent px-0 pb-4 h-auto shadow-none text-gray-500 hover:text-gray-700 transition-all gap-2"
                >
                  <LineChart size={18} /> 戰績
                </TabsTrigger>

                <TabsTrigger
                  value="ranking"
                  className="data-[state=active]:border-primary-600 data-[state=active]:text-primary-600 border-b-2 border-transparent rounded-none bg-transparent px-0 pb-4 h-auto shadow-none text-gray-500 hover:text-gray-700 transition-all gap-2"
                >
                  <Trophy size={18} /> 我的排名
                </TabsTrigger>
              </>
            )}

            <TabsTrigger
              value="settings"
              className="data-[state=active]:border-primary-600 data-[state=active]:text-primary-600 border-b-2 border-transparent rounded-none bg-transparent px-0 pb-4 h-auto shadow-none text-gray-500 hover:text-gray-700 transition-all gap-2"
            >
              <SettingsIcon size={18} /> 設定
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            {children}
          </div>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
