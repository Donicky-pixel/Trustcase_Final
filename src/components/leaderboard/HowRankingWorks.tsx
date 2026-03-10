import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Clock, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const metrics = [
  {
    icon: Trophy,
    title: "Rating Points (RP)",
    description: "綜合績效積分",
  },
  {
    icon: Clock,
    title: "準時率 OTR",
    description: "按時交付比例",
  },
  {
    icon: CheckCircle,
    title: "一次驗收通過率 FPA",
    description: "品質指標",
  },
];

export function HowRankingWorks() {
  return (
    <section className="py-12 bg-muted/30">
      <div className="container-tight">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-2 flex items-center justify-center gap-2">
            <Trophy className="h-6 w-6 text-primary" />
            排名如何計算？
          </h2>
          <p className="text-muted-foreground">
            TrustCase 的排名基於客觀的交付數據，而非主觀評價
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <Card key={index}>
              <CardContent className="pt-6 text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <metric.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">{metric.title}</h3>
                <p className="text-sm text-muted-foreground">{metric.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link
            to="/rules/terms"
            className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium"
          >
            了解完整積分規則
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
