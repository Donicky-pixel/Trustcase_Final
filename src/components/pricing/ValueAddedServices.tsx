import { Briefcase, FileText, Clock, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const services = [
  {
    icon: Briefcase,
    name: "深度專案代管",
    price: "+5%",
    description: "專人協助監督進度、協調溝通",
  },
  {
    icon: FileText,
    name: "法律合約客製",
    price: "NT$ 5,000 起",
    description: "專業律師協助修改合約條款",
  },
  {
    icon: Clock,
    name: "加急仲裁",
    price: "NT$ 3,000",
    description: "48 小時內優先處理爭議",
  },
  {
    icon: Search,
    name: "人才獵頭服務",
    price: "專案報價",
    description: "主動為您搜尋匹配人才",
  },
];

export function ValueAddedServices() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-foreground mb-4">增值服務</h2>
          <p className="text-body text-muted-foreground max-w-2xl mx-auto">
            需要更多協助？我們提供額外的專業服務
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {services.map((service, index) => (
            <Card key={index} className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <service.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">{service.name}</h3>
                <p className="text-primary font-semibold text-sm mb-2">{service.price}</p>
                <p className="text-sm text-muted-foreground">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
