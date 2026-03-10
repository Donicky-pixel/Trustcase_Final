import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const tabs = [
  { path: "/leaderboard/overall", label: "全站榜" },
  { path: "/leaderboard/roles", label: "角色榜" },
];

export function LeaderboardTabs() {
  const location = useLocation();

  return (
    <div className="border-b border-border bg-background sticky top-20 z-10">
      <div className="container-tight">
        <nav className="flex gap-8">
          {tabs.map((tab) => (
            <Link
              key={tab.path}
              to={tab.path}
              className={cn(
                "py-4 text-sm font-medium border-b-2 transition-colors",
                location.pathname === tab.path
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
