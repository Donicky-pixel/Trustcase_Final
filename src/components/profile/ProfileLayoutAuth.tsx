import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { User, Shield, BarChart3, Trophy, Settings } from "lucide-react";

interface ProfileLayoutAuthProps {
  children: React.ReactNode;
  title: string;
}

const navItems = [
  { icon: User, label: "個人資料", href: "/profile/edit" },
  { icon: Shield, label: "KYC 驗證", href: "/profile/kyc" },
  { icon: BarChart3, label: "戰績", href: "/profile/stats" },
  { icon: Trophy, label: "我的排名", href: "/profile/leaderboard" },
  { icon: Settings, label: "設定", href: "/profile/settings" },
];

export function ProfileLayoutAuth({ children, title }: ProfileLayoutAuthProps) {
  const location = useLocation();

  return (
    <AuthenticatedLayout showHeader={false}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        </div>

        {/* Navigation Tabs */}
        <nav className="border-b border-gray-200">
          <div className="flex gap-1 overflow-x-auto pb-px">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                    "border-b-2",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  )}
                >
                  <item.icon size={18} />
                  {item.label}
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
    </AuthenticatedLayout>
  );
}
