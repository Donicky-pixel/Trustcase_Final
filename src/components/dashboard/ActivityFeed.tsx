import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Eye,
  DollarSign,
  MessageSquare,
  CheckCircle,
  Upload,
  FileSignature,
  AlertTriangle,
  Plus,
  Send,
  Search,
  Star,
  XCircle,
  Undo2,
  Pencil,
  Trash2,
  CreditCard,
  Gavel,
  ClipboardCheck,
  RefreshCcw,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";
import type { ActivityItem } from "@/hooks/useDashboard";

const actionConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  // 專案
  project_created: { icon: Plus, color: "text-primary-600 bg-primary-100", label: "專案已建立" },
  project_published: { icon: Send, color: "text-primary-600 bg-primary-100", label: "專案已發布" },
  project_status_changed: { icon: FileText, color: "text-primary-600 bg-primary-100", label: "專案狀態變更" },
  // 投標
  quote_submitted: { icon: Eye, color: "text-blue-600 bg-blue-100", label: "收到新投標" },
  quote_viewed: { icon: Search, color: "text-gray-600 bg-gray-100", label: "投標已查看" },
  quote_shortlisted: { icon: Star, color: "text-amber-600 bg-amber-100", label: "投標已列入候選" },
  quote_accepted: { icon: CheckCircle, color: "text-green-600 bg-green-100", label: "投標已接受" },
  quote_rejected: { icon: XCircle, color: "text-red-600 bg-red-100", label: "投標已拒絕" },
  quote_withdrawn: { icon: Undo2, color: "text-gray-600 bg-gray-100", label: "投標已撤回" },
  // 合約
  contract_generated: { icon: FileSignature, color: "text-primary-600 bg-primary-100", label: "合約已生成" },
  contract_signed: { icon: FileSignature, color: "text-green-600 bg-green-100", label: "合約已簽署" },
  // 里程碑
  milestone_created: { icon: Plus, color: "text-primary-600 bg-primary-100", label: "里程碑已建立" },
  milestone_updated: { icon: Pencil, color: "text-gray-600 bg-gray-100", label: "里程碑已更新" },
  milestone_deleted: { icon: Trash2, color: "text-red-600 bg-red-100", label: "里程碑已刪除" },
  checkout_initiated: { icon: CreditCard, color: "text-blue-600 bg-blue-100", label: "付款流程已啟動" },
  milestone_funded: { icon: DollarSign, color: "text-blue-600 bg-blue-100", label: "託管資金已入帳" },
  delivery_submitted: { icon: Upload, color: "text-amber-600 bg-amber-100", label: "交付物已提交" },
  milestone_approved: { icon: CheckCircle, color: "text-green-600 bg-green-100", label: "里程碑已驗收" },
  milestone_released: { icon: DollarSign, color: "text-green-600 bg-green-100", label: "款項已撥付" },
  milestone_revision_requested: { icon: AlertTriangle, color: "text-amber-600 bg-amber-100", label: "要求修改交付物" },
  dispute_raised: { icon: Gavel, color: "text-red-600 bg-red-100", label: "已發起爭議" },
  // 需求規格
  spec_generated: { icon: ClipboardCheck, color: "text-primary-600 bg-primary-100", label: "需求規格已生成" },
  spec_confirmed: { icon: ClipboardCheck, color: "text-green-600 bg-green-100", label: "需求規格已確認" },
  // 託管退款
  "escrow.refunded": { icon: RefreshCcw, color: "text-red-600 bg-red-100", label: "託管已退款" },
};

const defaultConfig = { icon: FileText, color: "text-gray-600 bg-gray-100", label: "活動" };

function groupByDate(activities: ActivityItem[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const groups: { label: string; items: ActivityItem[] }[] = [];

  const todayItems = activities.filter((a) => new Date(a.created_at) >= today);
  const yesterdayItems = activities.filter(
    (a) => new Date(a.created_at) >= yesterday && new Date(a.created_at) < today
  );
  const olderItems = activities.filter((a) => new Date(a.created_at) < yesterday);

  if (todayItems.length > 0) groups.push({ label: "今天", items: todayItems });
  if (yesterdayItems.length > 0) groups.push({ label: "昨天", items: yesterdayItems });
  if (olderItems.length > 0) groups.push({ label: "更早", items: olderItems });

  return groups;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
  loading: boolean;
}

export function ActivityFeed({ activities, loading }: ActivityFeedProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">最近活動</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">最近活動</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">目前沒有活動紀錄</p>
        </CardContent>
      </Card>
    );
  }

  const grouped = groupByDate(activities);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">最近活動</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {grouped.map((group) => (
            <div key={group.label}>
              <h4 className="text-sm font-medium text-gray-500 mb-3">{group.label}</h4>
              <div className="relative pl-6 border-l-2 border-gray-200 space-y-4">
                {group.items.map((activity) => {
                  const config = actionConfig[activity.action] || defaultConfig;
                  const Icon = config.icon;

                  return (
                    <div key={activity.id} className="relative">
                      <div
                        className={`absolute -left-[25px] w-4 h-4 rounded-full ${config.color} flex items-center justify-center`}
                      >
                        <Icon className="w-2.5 h-2.5" />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm text-gray-700">
                            {config.label}
                            {activity.project_title && (
                              <span className="text-gray-500"> — {activity.project_title}</span>
                            )}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400 whitespace-nowrap">
                          {formatDistanceToNow(new Date(activity.created_at), {
                            addSuffix: true,
                            locale: zhTW,
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
