import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { User, Shield, BarChart3, Trophy, Settings } from "lucide-react";




interface ProfileLayoutProps {
  children: React.ReactNode;
  title: string;
}

type Role = "client" | "freelancer";

const tabs = [
  { key: "profile", label: "個人資料", roles: ["client", "freelancer"] as Role[] },
  { key: "kyc", label: "KYC 驗證", roles: ["client", "freelancer"] as Role[] },

  // ✅ freelancer 才要
  { key: "stats", label: "戰績", roles: ["freelancer"] as Role[] },
  { key: "ranking", label: "我的排名", roles: ["freelancer"] as Role[] },

  { key: "settings", label: "設定", roles: ["client", "freelancer"] as Role[] },
];

const navItems = [
  { icon: User, label: "個人資料", href: "/profile/edit" },
  { icon: Shield, label: "KYC 驗證", href: "/profile/kyc" },
  { icon: BarChart3, label: "戰績", href: "/profile/stats" },
  { icon: Trophy, label: "我的排名", href: "/profile/leaderboard" },
  { icon: Settings, label: "設定", href: "/profile/settings" },
];



export function ProfileLayout({ children, title }: ProfileLayoutProps) {
  const location = useLocation();
  console.log("PROFILE LAYOUT FILE =", "src/components/profile/ProfileLayout.tsx");
  const role = (localStorage.getItem("role") as Role) ?? "client";
  const visibleTabs = tabs.filter((t) => t.roles.includes(role));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        </div>

        {/* Navigation Tabs */}
        <nav className="mb-6 border-b border-gray-200">
          <div className="flex gap-1 overflow-x-auto pb-px">
            {visibleTabs.map((tab) => {
              const href = `/profile/${tab.key === "profile" ? "edit" : tab.key}`;
              const isActive = location.pathname === href;

              return (
                <Link
                  key={tab.key}
                  to={href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Content */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
