import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function FinalCTA() {
  return (
    <section className="py-20 md:py-28 bg-primary-600">
      <div className="container-tight text-center">
        <h2 className="text-h2 md:text-display text-primary-foreground mb-4">
          準備好開始了嗎？
        </h2>
        <p className="text-body-lg text-primary-100 mb-8 max-w-lg mx-auto">
          加入 TrustCase，讓每一次合作都安心可靠
        </p>
        <Button variant="cta" size="xl" asChild>
          <Link to="/auth/register">
            免費註冊
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
