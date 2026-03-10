import { useState } from "react";
import { ShieldCheck, FileText, BarChart3, Wallet, TrendingUp, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const clientCards = [
  {
    icon: ShieldCheck,
    title: "支付有保障",
    description: "資金託管於第三方，驗收通過才放款，不怕被跑路",
  },
  {
    icon: FileText,
    title: "需求不模糊",
    description: "AI 輔助規格產出，將想法轉化為清晰的驗收標準",
  },
  {
    icon: BarChart3,
    title: "選人有依據",
    description: "基於準時率、一次驗收率等客觀數據，告別無效評價",
  },
];

const freelancerCards = [
  {
    icon: Wallet,
    title: "收款有保障",
    description: "里程碑完成即可請款，告別拖款爛帳",
  },
  {
    icon: TrendingUp,
    title: "牌位會說話",
    description: "用可量化的職業信用，累積專業聲譽",
  },
  {
    icon: Users,
    title: "組隊接大案",
    description: "透過組隊大廳找夥伴，承接更大規模專案",
  },
];

interface ValueCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
}

function ValueCard({ icon: Icon, title, description }: ValueCardProps) {
  return (
    <div className="bg-card rounded-xl p-6 shadow-card card-hover border border-gray-100">
      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-primary-500" />
      </div>
      <h3 className="text-h4 text-gray-900 mb-2">{title}</h3>
      <p className="text-body-sm text-gray-600">{description}</p>
    </div>
  );
}

export function ValueProposition() {
  return (
    <section className="section-padding bg-background">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-gray-900 mb-4">為什麼選擇 TrustCase？</h2>
          <p className="text-body-lg text-gray-600 max-w-2xl mx-auto">
            無論你是案主還是接案者，我們都能幫助你安心合作
          </p>
        </div>

        <Tabs defaultValue="client" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="client" className="text-body">我是案主</TabsTrigger>
            <TabsTrigger value="freelancer" className="text-body">我是接案者</TabsTrigger>
          </TabsList>

          <TabsContent value="client" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clientCards.map((card, index) => (
                <ValueCard key={index} {...card} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="freelancer" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {freelancerCards.map((card, index) => (
                <ValueCard key={index} {...card} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
