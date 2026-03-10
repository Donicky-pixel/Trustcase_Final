import { Shield } from "lucide-react";

export function PricingHero() {
  return (
    <section className="bg-gradient-to-b from-primary/5 to-background py-16 md:py-24">
      <div className="container-tight text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
          <Shield className="h-4 w-4" />
          <span className="text-sm font-medium">透明定價</span>
        </div>
        <h1 className="text-h1 text-foreground mb-4">
          透明收費，成功才付費
        </h1>
        <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto">
          TrustCase 只在里程碑成功交付並付款時收取服務費。沒有隱藏費用，沒有訂閱制，您的成功就是我們的成功。
        </p>
      </div>
    </section>
  );
}
