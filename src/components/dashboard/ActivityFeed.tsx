import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  Eye,
  DollarSign,
  MessageSquare,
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

  return groups;
}

export function ActivityFeed() {
  const groupedActivities = groupActivitiesByDate(mockActivities);

  if (mockActivities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">最近活動</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">
            目前沒有活動紀錄
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">最近活動</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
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
