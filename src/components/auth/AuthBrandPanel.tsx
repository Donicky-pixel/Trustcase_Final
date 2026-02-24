import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const features = [
  "AI 輔助規格產出",
  "里程碑資金託管",
  "客觀數據評價系統",
];

export function AuthBrandPanel() {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-primary-600 text-primary-foreground flex-col justify-between p-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
            <span className="font-bold text-xl">T</span>
          </div>
          <span className="font-bold text-2xl">TrustCase</span>
        </Link>
      </div>

      <div className="relative z-10 space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
            讓每一次外包
            <br />
            都能安心交付
          </h1>
          <p className="text-primary-100 text-lg max-w-md">
            台灣首個以履約保障為核心的軟體外包平台
          </p>
        </div>

        <ul className="space-y-4">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-3">
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Check className="w-4 h-4" />
              </div>
              <span className="text-primary-100">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10">
        <p className="text-primary-200 text-sm">
          © 2026 TrustCase. All rights reserved.
        </p>
      </div>
    </div>
  );
}
