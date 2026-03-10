import { Sparkles, Lock, BarChart3, Scale } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI 規格產出",
    subtitle: "需求從模糊到清晰",
    description: "輸入商業目標，AI 協助產出使用者故事與驗收標準，減少溝通成本與誤解",
  },
  {
    icon: Lock,
    title: "里程碑託管",
    subtitle: "資金安全有保障",
    description: "分階段託管資金，每個里程碑驗收後自動放款，雙方都有保障",
  },
  {
    icon: BarChart3,
    title: "客觀 KPI",
    subtitle: "選人不再靠感覺",
    description: "準時率、一次驗收率、完成專案數，用數據說話，告別無效評價",
  },
  {
    icon: Scale,
    title: "快速仲裁",
    subtitle: "爭議高效解決",
    description: "專家審核機制，7 天內完成裁決，讓爭議不再拖延",
  },
];

export function TrustFeatures() {
  return (
    <section className="section-padding bg-background">
      <div className="container-tight">
        <div className="text-center mb-16">
          <h2 className="text-h2 text-gray-900 mb-4">四大核心功能</h2>
          <p className="text-body-lg text-gray-600 max-w-2xl mx-auto">
            我們用技術與機制，解決外包市場的信任問題
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="flex gap-6 p-6 rounded-xl bg-gray-50 border border-gray-100 card-hover"
              >
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Icon className="w-7 h-7 text-primary-600" />
                  </div>
                </div>
                <div>
                  <p className="text-caption text-primary-600 font-medium mb-1">
                    {feature.subtitle}
                  </p>
                  <h3 className="text-h4 text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-body-sm text-gray-600">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
