import { useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { ValueProposition } from "@/components/home/ValueProposition";
import { HowItWorks } from "@/components/home/HowItWorks";
import { TrustFeatures } from "@/components/home/TrustFeatures";
import { SuccessCases } from "@/components/home/SuccessCases";
import { StatsSection } from "@/components/home/StatsSection";
import { FinalCTA } from "@/components/home/FinalCTA";

const Index = () => {
  useEffect(() => {
    // Set page title and meta tags for SEO
    document.title = "TrustCase - 台灣首選軟體外包履約平台";
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "TrustCase 透過 AI 規格產出、里程碑託管、客觀 KPI 評價，讓軟體外包更安心可靠。立即免費註冊！"
      );
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content =
        "TrustCase 透過 AI 規格產出、里程碑託管、客觀 KPI 評價，讓軟體外包更安心可靠。立即免費註冊！";
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <ValueProposition />
        <HowItWorks />
        <TrustFeatures />
        <SuccessCases />
        <StatsSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
