import { Link } from "react-router-dom";
import {
  AlertTriangle,
  UserCheck,
  CreditCard,
  Building,
  Clock,
  Wallet,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Database } from "@/integrations/supabase/types";

type UserRole = Database["public"]["Enums"]["user_role"];

interface SystemAlert {
  id: string;
  type: "kyc" | "payment" | "receiving" | "profile" | "deadline" | "balance";
  priority: "high" | "medium";
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

<<<<<<< HEAD
function buildAlerts(role: UserRole, profile: Record<string, unknown> | null): SystemAlert[] {
  const alerts: SystemAlert[] = [];

  // KYC check — applies to both roles
  const kycStatus = profile?.kyc_status as string | undefined;
  if (!kycStatus || kycStatus !== "approved") {
    alerts.push({
      id: "kyc",
      type: "kyc",
      priority: "high",
      title: kycStatus === "submitted" ? "KYC 審核中" : "KYC 未完成",
      description: kycStatus === "submitted"
        ? "您的身份驗證正在審核中，請耐心等候"
        : "完成身份驗證以啟用完整功能",
      actionLabel: kycStatus === "submitted" ? "查看狀態" : "前往驗證",
      actionHref: "/profile/kyc",
    });
  }

  // Profile completeness — especially important for freelancers
  if (role === "freelancer") {
    const hasDisplayName = !!profile?.display_name;
    const hasBio = !!profile?.bio;
    if (!hasDisplayName || !hasBio) {
      alerts.push({
        id: "profile",
        type: "profile",
        priority: "medium",
        title: "個人資料不完整",
        description: "完善資料以提升媒合機會",
        actionLabel: "編輯資料",
        actionHref: "/profile/edit",
      });
    }
  }

  return alerts;
}

interface SystemAlertsProps {
  role: UserRole;
  profile: Record<string, unknown> | null;
=======
// Mock system alerts
const clientAlerts: SystemAlert[] = [
  {
    id: "kyc",
    type: "kyc",
    priority: "high",
    title: "KYC 未完成",
    description: "完成身份驗證以啟用完整功能",
    actionLabel: "前往驗證",
    actionHref: "/profile/kyc",
  },
  {
    id: "payment",
    type: "payment",
    priority: "high",
    title: "付款方式未設定",
    description: "設定付款方式以開始發案",
    actionLabel: "設定付款",
    actionHref: "/finance/accounts",
  },
];

const freelancerAlerts: SystemAlert[] = [
  {
    id: "kyc",
    type: "kyc",
    priority: "high",
    title: "KYC 未完成",
    description: "完成身份驗證以啟用完整功能",
    actionLabel: "前往驗證",
    actionHref: "/profile/kyc",
  },
  {
    id: "receiving",
    type: "receiving",
    priority: "high",
    title: "收款帳戶未設定",
    description: "設定收款帳戶以接收款項",
    actionLabel: "設定收款",
    actionHref: "/finance/accounts",
  },
  {
    id: "profile",
    type: "profile",
    priority: "medium",
    title: "個人資料不完整",
    description: "完善資料以提升媒合機會",
    actionLabel: "編輯資料",
    actionHref: "/profile/edit",
  },
];

interface SystemAlertsProps {
  role: UserRole;
>>>>>>> origin/trustcase_dev_v2
  dismissedIds?: string[];
  onDismiss?: (id: string) => void;
}

<<<<<<< HEAD
export function SystemAlerts({ role, profile, dismissedIds = [], onDismiss }: SystemAlertsProps) {
  const alerts = buildAlerts(role, profile);
=======
export function SystemAlerts({ role, dismissedIds = [], onDismiss }: SystemAlertsProps) {
  const alerts = role === "client" ? clientAlerts : freelancerAlerts;
>>>>>>> origin/trustcase_dev_v2
  const visibleAlerts = alerts.filter((a) => !dismissedIds.includes(a.id));

  if (visibleAlerts.length === 0) {
    return null;
  }

  const getIcon = (type: SystemAlert["type"]) => {
    switch (type) {
      case "kyc":
        return UserCheck;
      case "payment":
        return CreditCard;
      case "receiving":
        return Building;
      case "profile":
        return UserCheck;
      case "deadline":
        return Clock;
      case "balance":
        return Wallet;
      default:
        return AlertTriangle;
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="font-medium text-gray-900">系統提醒</h3>
      {visibleAlerts.map((alert) => {
        const Icon = getIcon(alert.type);
        const isHigh = alert.priority === "high";
        
        return (
          <Alert
            key={alert.id}
            className={
              isHigh
                ? "border-warning bg-warning/10"
                : "border-primary-200 bg-primary-50"
            }
          >
            <Icon className={`h-4 w-4 ${isHigh ? "text-warning" : "text-primary-600"}`} />
            <div className="flex-1">
              <AlertTitle className="text-sm font-medium">{alert.title}</AlertTitle>
              <AlertDescription className="text-sm text-gray-600 mt-1">
                {alert.description}
              </AlertDescription>
              <Link
                to={alert.actionHref}
                className="text-sm text-primary-600 hover:underline mt-2 inline-block"
              >
                {alert.actionLabel} →
              </Link>
            </div>
            {alert.priority !== "high" && onDismiss && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 absolute top-2 right-2"
                onClick={() => onDismiss(alert.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </Alert>
        );
      })}
    </div>
  );
}
