import { Link } from "react-router-dom";
import { Plus, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Database } from "@/integrations/supabase/types";

type UserRole = Database["public"]["Enums"]["user_role"];

interface WelcomeBannerProps {
  displayName: string | null;
  role: UserRole;
  todoCount: number;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "早安";
  if (hour < 18) return "午安";
  return "晚安";
}

export function WelcomeBanner({ displayName, role, todoCount }: WelcomeBannerProps) {
  const greeting = getGreeting();

  return (
    <div className="bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl p-6 text-white">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">
            {greeting}，{displayName || "用戶"}！
          </h1>
          <p className="text-primary-100">
            {todoCount > 0
              ? `今天有 ${todoCount} 件待處理事項`
              : "✨ 太棒了！目前沒有待處理事項"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {role === "client" ? (
            <Button
              variant="secondary"
              className="bg-white text-primary-600 hover:bg-primary-50"
              asChild
            >
              <Link to="/projects/create">
                <Plus className="w-4 h-4 mr-2" />
                發布新案件
              </Link>
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                className="bg-white text-primary-600 hover:bg-primary-50"
                asChild
              >
                <Link to="/projects/browse">
                  <Search className="w-4 h-4 mr-2" />
                  瀏覽案件
                </Link>
              </Button>
              <Button
                variant="secondary"
                className="bg-white/20 text-white hover:bg-white/30"
                asChild
              >
                <Link to="/lobby/browse">
                  <Users className="w-4 h-4 mr-2" />
                  查看組隊大廳
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
