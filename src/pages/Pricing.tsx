import { useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PricingHero } from "@/components/pricing/PricingHero";
import { PricingCards } from "@/components/pricing/PricingCards";
import { HowItWorks } from "@/components/pricing/HowItWorks";
import { ComparisonTable } from "@/components/pricing/ComparisonTable";
import { ValueAddedServices } from "@/components/pricing/ValueAddedServices";
import { PricingFAQ } from "@/components/pricing/PricingFAQ";
import { PricingCTA } from "@/components/pricing/PricingCTA";

export default function Pricing() {
  useEffect(() => {
    document.title = "費用說明 - TrustCase";
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20">
        <PricingHero />
        <PricingCards />
        <HowItWorks />
        <ComparisonTable />
        <ValueAddedServices />
        <PricingFAQ />
        <PricingCTA />
      </main>
      <Footer />
    </div>
  );
}
