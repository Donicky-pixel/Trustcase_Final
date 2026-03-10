import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CTABannerProps {
  type: "projects" | "talents" | "lobby";
}

const ctaContent = {
  projects: {
    title: "想投標這些案件？",
    cta: "免費註冊成為接案者",
    role: "freelancer",
  },
  talents: {
    title: "想邀請這些人才接案？",
    cta: "免費註冊成為案主",
    role: "client",
  },
  lobby: {
    title: "想加入隊伍或自己建房？",
    cta: "免費註冊",
    role: undefined,
  },
};

export function CTABanner({ type }: CTABannerProps) {
  const content = ctaContent[type];
  const href = content.role
    ? `/auth/register?role=${content.role}`
    : "/auth/register";

  return (
    <div className="bg-primary-50 border border-primary-100 rounded-xl p-6 md:p-8 text-center">
      <h3 className="text-h4 text-primary-700 mb-4">{content.title}</h3>
      <Button asChild>
        <Link to={href}>
          {content.cta}
          <ArrowRight className="ml-2 w-4 h-4" />
        </Link>
      </Button>
    </div>
  );
}
