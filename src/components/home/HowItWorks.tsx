import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Sparkles, Users, CreditCard, Search, FileCheck, PenTool, Banknote } from "lucide-react";

const clientSteps = [
  {
    icon: Upload,
    title: "發布需求",
    description: "填寫專案資訊、設定預算時程",
  },
  {
    icon: Sparkles,
    title: "AI 優化規格",
    description: "系統協助產出清晰驗收標準",
  },
  {
    icon: Users,
    title: "選擇最佳人選",
    description: "查看投標、比較 KPI 數據",
  },
  {
    icon: CreditCard,
    title: "驗收放款",
    description: "里程碑交付、驗收通過放款",
  },
];

const freelancerSteps = [
  {
    icon: Search,
    title: "瀏覽案件",
    description: "依技能篩選、查看清晰規格",
  },
  {
    icon: FileCheck,
    title: "提交投標",
    description: "報價、交付方案",
  },
  {
    icon: PenTool,
    title: "簽約開工",
    description: "確認合約條款、資金進入託管",
  },
  {
    icon: Banknote,
    title: "交付請款",
    description: "上傳交付物、請款、領款",
  },
];

interface StepCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  stepNumber: number;
}

function StepCard({ icon: Icon, title, description, stepNumber }: StepCardProps) {
  return (
    <div className="relative flex flex-col items-center text-center">
      {/* Step number */}
      <div className="w-10 h-10 bg-primary-600 text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mb-4 z-10">
        {stepNumber}
      </div>
      
      {/* Icon */}
      <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-primary-600" />
      </div>
      
      {/* Content */}
      <h3 className="text-h4 text-gray-900 mb-2">{title}</h3>
      <p className="text-body-sm text-gray-600 max-w-[200px]">{description}</p>
    </div>
  );
}

function StepConnector() {
  return (
    <div className="hidden md:block absolute left-0 right-0 top-5 h-0.5 bg-gray-200 z-0" />
  );
}

export function HowItWorks() {
  return (
    <section className="section-padding bg-gray-50">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-gray-900 mb-4">如何運作？</h2>
          <p className="text-body-lg text-gray-600 max-w-2xl mx-auto">
            簡單四步驟，開始你的安心外包之旅
          </p>
        </div>

        <Tabs defaultValue="client" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-12">
            <TabsTrigger value="client" className="text-body">發案流程</TabsTrigger>
            <TabsTrigger value="freelancer" className="text-body">接案流程</TabsTrigger>
          </TabsList>

          <TabsContent value="client" className="animate-fade-in">
            <div className="relative">
              <StepConnector />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {clientSteps.map((step, index) => (
                  <StepCard key={index} {...step} stepNumber={index + 1} />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="freelancer" className="animate-fade-in">
            <div className="relative">
              <StepConnector />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {freelancerSteps.map((step, index) => (
                  <StepCard key={index} {...step} stepNumber={index + 1} />
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
