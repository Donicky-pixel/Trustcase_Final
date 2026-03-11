import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
<<<<<<< HEAD
import { Skeleton } from "@/components/ui/skeleton";
=======
>>>>>>> origin/trustcase_dev_v2
import {
  FileText,
  Eye,
  DollarSign,
  MessageSquare,
<<<<<<< HEAD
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
=======
  Award,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";

interface Activity {
  id: string;
  type: "status_change" | "bid_viewed" | "payment" | "message" | "rank_up";
  title: string;
  description: string;
  timestamp: Date;
}

// Mock activities
const mockActivities: Activity[] = [
  {
    id: "1",
    type: "bid_viewed",
    title: "投標已被查看",
    description: "你對「Logo 設計」的投標已被查看",
    timestamp: new Date(Date.now() - 1000 * 60 * 90), // 1.5 hours ago
  },
  {
    id: "2",
    type: "payment",
    title: "款項已入帳",
    description: "「電商後台」M2 款項 NT$30,000 已入帳",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
  },
  {
    id: "3",
    type: "message",
    title: "新訊息",
    description: "Alice 在「電商後台」發送了新訊息",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26), // yesterday
  },
  {
    id: "4",
    type: "status_change",
    title: "階段變更",
    description: "「電商後台」已進入 M3 階段",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30), // yesterday
  },
  {
    id: "5",
    type: "rank_up",
    title: "牌位提升",
    description: "恭喜！你的牌位已提升至 Gold",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
  },
];

function getActivityIcon(type: Activity["type"]) {
  switch (type) {
    case "status_change":
      return FileText;
    case "bid_viewed":
      return Eye;
    case "payment":
      return DollarSign;
    case "message":
      return MessageSquare;
    case "rank_up":
      return Award;
    default:
      return FileText;
  }
}

function getActivityColor(type: Activity["type"]) {
  switch (type) {
    case "status_change":
      return "text-primary-600 bg-primary-100";
    case "bid_viewed":
      return "text-gray-600 bg-gray-100";
    case "payment":
      return "text-success bg-green-100";
    case "message":
      return "text-primary-600 bg-primary-100";
    case "rank_up":
      return "text-warning bg-amber-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
}

function groupActivitiesByDate(activities: Activity[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const groups: { label: string; activities: Activity[] }[] = [];

  const todayActivities = activities.filter((a) => a.timestamp >= today);
  const yesterdayActivities = activities.filter(
    (a) => a.timestamp >= yesterday && a.timestamp < today
  );
  const olderActivities = activities.filter((a) => a.timestamp < yesterday);

  if (todayActivities.length > 0) {
    groups.push({ label: "今天", activities: todayActivities });
  }
  if (yesterdayActivities.length > 0) {
    groups.push({ label: "昨天", activities: yesterdayActivities });
  }
  if (olderActivities.length > 0) {
    groups.push({ label: "更早", activities: olderActivities });
  }
>>>>>>> origin/trustcase_dev_v2

  return groups;
}

<<<<<<< HEAD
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
=======
export function ActivityFeed() {
  const groupedActivities = groupActivitiesByDate(mockActivities);

  if (mockActivities.length === 0) {
>>>>>>> origin/trustcase_dev_v2
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">最近活動</CardTitle>
        </CardHeader>
        <CardContent>
<<<<<<< HEAD
          <p className="text-center text-gray-500 py-8">目前沒有活動紀錄</p>
=======
          <p className="text-center text-gray-500 py-8">
            目前沒有活動紀錄
          </p>
>>>>>>> origin/trustcase_dev_v2
        </CardContent>
      </Card>
    );
  }

<<<<<<< HEAD
  const grouped = groupByDate(activities);

=======
>>>>>>> origin/trustcase_dev_v2
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">最近活動</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
<<<<<<< HEAD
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
=======
          {groupedActivities.map((group) => (
            <div key={group.label}>
              <h4 className="text-sm font-medium text-gray-500 mb-3">{group.label}</h4>
              <div className="relative pl-6 border-l-2 border-gray-200 space-y-4">
                {group.activities.map((activity) => {
                  const Icon = getActivityIcon(activity.type);
                  const colorClass = getActivityColor(activity.type);
                  
                  return (
                    <div key={activity.id} className="relative">
                      {/* Timeline dot */}
                      <div
                        className={`absolute -left-[25px] w-4 h-4 rounded-full ${colorClass} flex items-center justify-center`}
                      >
                        <Icon className="w-2.5 h-2.5" />
                      </div>
                      
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-black-700">{activity.description}</p>
                        <span className="text-xs text-gray-400 whitespace-nowrap">
                          {formatDistanceToNow(activity.timestamp, {
>>>>>>> origin/trustcase_dev_v2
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
