import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUp, ArrowDown, LogIn, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";

interface YourRankingProps {
  isLoggedIn: boolean;
  ranking?: number;
  change?: number;
}

export function YourRanking({ isLoggedIn, ranking, change }: YourRankingProps) {
  if (!isLoggedIn) {
    return (
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="py-8 text-center">
          <h3 className="text-xl font-semibold text-foreground mb-2">
            想知道你的排名嗎？
          </h3>
          <p className="text-muted-foreground mb-6">
            登入或註冊以查看你在排行榜上的位置
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild variant="default">
              <Link to="/auth/login">
                <LogIn className="h-4 w-4 mr-2" />
                登入查看
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/auth/register">
                <UserPlus className="h-4 w-4 mr-2" />
                免費註冊
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!ranking) {
    return (
      <Card className="bg-muted/50">
        <CardContent className="py-8 text-center">
          <h3 className="text-xl font-semibold text-foreground mb-2">
            尚未進入排行榜
          </h3>
          <p className="text-muted-foreground mb-6">
            完成更多專案以獲得排名資格
          </p>
          <Button asChild>
            <Link to="/projects/browse">開始接案</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
      <CardContent className="py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-sm text-muted-foreground mb-1">你的排名</p>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-foreground">#{ranking}</span>
              {change !== undefined && change !== 0 && (
                <span
                  className={`flex items-center gap-1 text-sm font-medium ${
                    change > 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {change > 0 ? (
                    <>
                      <ArrowUp className="h-4 w-4" />
                      較上週 +{change}
                    </>
                  ) : (
                    <>
                      <ArrowDown className="h-4 w-4" />
                      較上週 {change}
                    </>
                  )}
                </span>
              )}
            </div>
          </div>
          <Button asChild variant="outline">
            <Link to="/profile/stats">查看完整戰績</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
