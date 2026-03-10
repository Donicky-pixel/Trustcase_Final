import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Brain, BookOpen, Users, HelpCircle } from "lucide-react";

interface CommunityLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
  /** ✅ 是否顯示上方大標題（你說會閃一下的那塊） */
  showPageHeader?: boolean;

}

const navItems = [
  { href: "/community/mbti", label: "MBTI 測試", icon: Brain },
  { href: "/community/learning", label: "學習資源", icon: BookOpen },
  { href: "/community/social", label: "社群平台", icon: Users },
  { href: "/community/knowledge", label: "知識庫", icon: HelpCircle },
];

export function CommunityLayout({
  children,
  title,
  description,
  showPageHeader = false, // ✅ 你要直接消失：預設 false
}: CommunityLayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 pt-24 md:pt-28 pb-8">
        {/* ✅ Page Header（你說會先出現再消失的字） */}
        {showPageHeader && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            {description && <p className="mt-2 text-muted-foreground">{description}</p>}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-8 border-b border-border">
          <nav className="flex gap-1 -mb-px overflow-x-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  )}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Page Content */}
        <div>{children}</div>
      </main>

      <Footer />
    </div>
  );
}