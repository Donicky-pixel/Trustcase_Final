import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Link } from "react-router-dom";

const clientFeatures = [
  "免費發布案件",
  "AI 規格產出工具",
  "里程碑資金託管",
  "爭議仲裁服務",
  "專案管理工具",
];

const freelancerFeatures = [
  "免費瀏覽與投標",
  "個人品牌頁面",
  "KPI 與牌位系統",
  "收款保障",
  "組隊大廳功能",
];

export function PricingCards() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container-tight">
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Client Plan */}
          <Card className="relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border-2 border-border">
            <CardHeader className="text-center pb-2">
              <h3 className="text-xl font-semibold text-foreground">案主方案</h3>
            </CardHeader>
            <CardContent className="text-center pt-6 pb-8">
              <div className="mb-4">
                <span className="text-6xl font-bold text-primary">5</span>
                <span className="text-2xl text-primary">%</span>
              </div>
              <p className="text-sm text-muted-foreground mb-8">
                服務費 · 基於每個里程碑的成交金額計算
              </p>
              <ul className="space-y-3 text-left">
                {clientFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full" size="lg">
                <Link to="/auth/register?role=client">立即發案</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Freelancer Plan */}
          <Card className="relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border-2 border-primary">
            <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-3 py-1 text-xs font-medium rounded-bl-lg">
              熱門選擇
            </div>
            <CardHeader className="text-center pb-2">
              <h3 className="text-xl font-semibold text-foreground">接案者方案</h3>
            </CardHeader>
            <CardContent className="text-center pt-6 pb-8">
              <div className="mb-4">
                <span className="text-6xl font-bold text-primary">10</span>
                <span className="text-2xl text-primary">%</span>
              </div>
              <p className="text-sm text-muted-foreground mb-8">
                服務費 · 基於每個里程碑的收入金額計算
              </p>
              <ul className="space-y-3 text-left">
                {freelancerFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full" size="lg">
                <Link to="/auth/register?role=freelancer">立即接案</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
