import { CheckCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const milestones = [
  { id: "M1", amount: "10,000", description: "需求分析" },
  { id: "M2", amount: "30,000", description: "設計稿" },
  { id: "M3", amount: "40,000", description: "開發實作" },
  { id: "M4", amount: "20,000", description: "測試上線" },
];

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-foreground mb-4">收費時機說明</h2>
          <p className="text-body text-muted-foreground max-w-2xl mx-auto">
            每個里程碑獨立結算，只有驗收通過後才會收取服務費
          </p>
        </div>

        {/* Example Project */}
        <Card className="max-w-3xl mx-auto mb-12">
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <p className="text-sm text-muted-foreground">專案總金額</p>
              <p className="text-3xl font-bold text-foreground">NT$ 100,000</p>
              <p className="text-sm text-muted-foreground mt-1">分為 4 個里程碑</p>
            </div>

            {/* Milestone Flow */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
              {milestones.map((milestone, index) => (
                <div key={milestone.id} className="flex items-center gap-2">
                  <div className="bg-primary/10 rounded-lg px-4 py-2 text-center">
                    <p className="text-xs text-muted-foreground">{milestone.id}</p>
                    <p className="text-sm font-semibold text-foreground">NT$ {milestone.amount}</p>
                  </div>
                  {index < milestones.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
                  )}
                </div>
              ))}
            </div>

            {/* Key Points */}
            <div className="flex flex-wrap justify-center gap-4">
              {[
                "每個里程碑獨立結算",
                "驗收通過才收費",
                "爭議裁決敗方不收費",
              ].map((point, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Calculation Example */}
        <div className="max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">計算範例</h3>
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>項目</TableHead>
                    <TableHead className="text-right">金額</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>里程碑原金額</TableCell>
                    <TableCell className="text-right font-medium">NT$ 50,000</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>案主支付</TableCell>
                    <TableCell className="text-right font-medium">NT$ 52,500 <span className="text-muted-foreground text-sm">(+5%)</span></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>接案者收到</TableCell>
                    <TableCell className="text-right font-medium">NT$ 45,000 <span className="text-muted-foreground text-sm">(-10%)</span></TableCell>
                  </TableRow>
                  <TableRow className="bg-muted/50">
                    <TableCell className="font-semibold">平台服務費</TableCell>
                    <TableCell className="text-right font-semibold text-primary">NT$ 7,500 <span className="text-muted-foreground text-sm">(15%)</span></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
