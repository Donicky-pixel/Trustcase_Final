import { Button } from "@/components/ui/button";
import { ArrowRight, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";

export function PricingCTA() {
  return (
    <section className="py-16 md:py-24 bg-primary text-primary-foreground">
      <div className="container-tight text-center">
        <h2 className="text-h2 mb-4">準備開始？</h2>
        <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
          加入數千位信任 TrustCase 的案主與接案者
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="gap-2"
          >
            <Link to="/auth/register?role=client">
              <Briefcase className="h-4 w-4" />
              立即發案
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="gap-2 bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          >
            <Link to="/auth/register?role=freelancer">
              立即接案
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
