import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";

const cases = [
  {
    clientName: "陳先生",
    clientRole: "電商創業家",
    projectType: "電商網站開發",
    budget: "NT$ 150,000 - 200,000",
    result: "準時交付、一次驗收通過",
    testimonial: "透過 TrustCase 的里程碑託管機制，我可以安心付款，不用擔心被跑路。AI 產生的規格文件也讓雙方溝通更順暢。",
  },
  {
    clientName: "林小姐",
    clientRole: "新創公司 PM",
    projectType: "手機 App 開發",
    budget: "NT$ 300,000 - 400,000",
    result: "準時交付、驗收順利",
    testimonial: "以前找外包總是擔心品質問題，現在可以透過 KPI 數據選擇合適的接案者，合作起來更有信心。",
  },
  {
    clientName: "張經理",
    clientRole: "製造業 IT 主管",
    projectType: "企業內部系統",
    budget: "NT$ 500,000+",
    result: "分階段驗收、品質穩定",
    testimonial: "組隊大廳的功能讓我們找到了一個完整的開發團隊，從設計到後端一次搞定，省去了很多協調的時間。",
  },
];

export function SuccessCases() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? cases.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === cases.length - 1 ? 0 : prev + 1));
  };

  const currentCase = cases[currentIndex];

  return (
    <section className="section-padding bg-gray-50">
      <div className="container-tight">
        <div className="text-center mb-12">
          <h2 className="text-h2 text-gray-900 mb-4">成功案例</h2>
          <p className="text-body-lg text-gray-600 max-w-2xl mx-auto">
            看看其他人如何透過 TrustCase 完成專案
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Case Card */}
          <div className="bg-card rounded-2xl p-8 md:p-12 shadow-card border border-gray-100">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Left - Client Info */}
              <div className="md:w-1/3">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">
                      {currentCase.clientName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{currentCase.clientName}</p>
                    <p className="text-body-sm text-gray-500">{currentCase.clientRole}</p>
                  </div>
                </div>
                <div className="space-y-2 text-body-sm">
                  <p>
                    <span className="text-gray-500">專案類型：</span>
                    <span className="text-gray-900">{currentCase.projectType}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">預算範圍：</span>
                    <span className="text-gray-900 font-mono">{currentCase.budget}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">結果：</span>
                    <span className="text-success font-medium">{currentCase.result}</span>
                  </p>
                </div>
              </div>

              {/* Right - Testimonial */}
              <div className="md:w-2/3 flex flex-col justify-center">
                <Quote className="w-10 h-10 text-primary-200 mb-4" />
                <blockquote className="text-body-lg text-gray-700 italic leading-relaxed">
                  {currentCase.testimonial}
                </blockquote>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrevious}
              className="rounded-full"
              aria-label="上一個案例"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            {/* Dots */}
            <div className="flex gap-2">
              {cases.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    index === currentIndex ? "bg-primary-600" : "bg-gray-300"
                  }`}
                  aria-label={`前往案例 ${index + 1}`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={goToNext}
              className="rounded-full"
              aria-label="下一個案例"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
