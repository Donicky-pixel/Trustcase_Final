import { Check, X, Shield, Zap, DollarSign } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const competitors = [
  {
    name: "TrustCase",
    highlight: true,
    clientFee: "5%",
    freelancerFee: "10%",
    timing: "里程碑驗收後",
    escrow: true,
  },
  {
    name: "Upwork",
    highlight: false,
    clientFee: "0%",
    freelancerFee: "5-20%",
    timing: "付款時",
    escrow: true,
  },
  {
    name: "Fiverr",
    highlight: false,
    clientFee: "5.5%",
    freelancerFee: "20%",
    timing: "付款時",
    escrow: true,
  },
  {
    name: "PRO360",
    highlight: false,
    clientFee: "0%",
    freelancerFee: "提案費+8%",
    timing: "提案時已收費",
    escrow: false,
  },
  {
    name: "104外包",
    highlight: false,
    clientFee: "會員費",
    freelancerFee: "會員費",
    timing: "訂閱制",
    escrow: false,
  },
];

const advantages = [
  {
    icon: Shield,
    title: "利益對齊",
    description: "只有專案成功，平台才收費",
  },
  {
    icon: DollarSign,
    title: "無提案費",
    description: "投標完全免費",
  },
  {
    icon: Zap,
    title: "完整託管",
    description: "資金安全有保障",
  },
];

export function ComparisonTable() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-foreground mb-4">競品比較</h2>
          <p className="text-body text-muted-foreground max-w-2xl mx-auto">
            看看 TrustCase 與其他平台的收費方式有何不同
          </p>
        </div>

        {/* Comparison Table */}
        <Card className="max-w-4xl mx-auto mb-12 overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[140px]">平台</TableHead>
                    <TableHead>案主費用</TableHead>
                    <TableHead>接案者費用</TableHead>
                    <TableHead>收費時機</TableHead>
                    <TableHead className="text-center">託管保障</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {competitors.map((competitor) => (
                    <TableRow
                      key={competitor.name}
                      className={competitor.highlight ? "bg-primary/5 hover:bg-primary/10" : ""}
                    >
                      <TableCell className="font-semibold">
                        {competitor.highlight && (
                          <span className="text-primary">{competitor.name}</span>
                        )}
                        {!competitor.highlight && competitor.name}
                      </TableCell>
                      <TableCell>{competitor.clientFee}</TableCell>
                      <TableCell>{competitor.freelancerFee}</TableCell>
                      <TableCell>{competitor.timing}</TableCell>
                      <TableCell className="text-center">
                        {competitor.escrow ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-muted-foreground mx-auto" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Advantages */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {advantages.map((advantage, index) => (
            <Card key={index} className="text-center">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <advantage.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{advantage.title}</h3>
                <p className="text-sm text-muted-foreground">{advantage.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
