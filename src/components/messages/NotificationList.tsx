import { Link } from "react-router-dom";
import { Mail, FileText, DollarSign, CheckCircle, Users, Megaphone, Lock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Notification, NotificationType } from "@/types/messages";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

const notificationIcons: Record<NotificationType, typeof Mail> = {
  bid_received: Mail,
  bid_accepted: CheckCircle,
  bid_rejected: Mail,
  project_status: FileText,
  payment_received: DollarSign,
  payment_sent: DollarSign,
  milestone_approved: CheckCircle,
  milestone_rejected: FileText,
  team_invite: Users,
  team_accepted: Users,
  system_announcement: Megaphone,
  account_security: Lock,
};

const notificationColors: Record<NotificationType, string> = {
  bid_received: "text-blue-500",
  bid_accepted: "text-green-500",
  bid_rejected: "text-red-500",
  project_status: "text-purple-500",
  payment_received: "text-green-500",
  payment_sent: "text-orange-500",
  milestone_approved: "text-green-500",
  milestone_rejected: "text-red-500",
  team_invite: "text-blue-500",
  team_accepted: "text-green-500",
  system_announcement: "text-purple-500",
  account_security: "text-yellow-500",
};

export function NotificationList({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
}: NotificationListProps) {
  const unreadNotifications = notifications.filter((n) => !n.isRead);
  const readNotifications = notifications.filter((n) => n.isRead);
  const unreadCount = unreadNotifications.length;

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <h2 className="text-lg font-semibold">系統通知</h2>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onMarkAllAsRead}>
            標記全部已讀
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="flex-1 flex flex-col min-h-0">
        <TabsList className="mx-4 mt-4">
          <TabsTrigger value="all">全部</TabsTrigger>
          <TabsTrigger value="unread">
            未讀 {unreadCount > 0 && `(${unreadCount})`}
          </TabsTrigger>
          <TabsTrigger value="read">已讀</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="flex-1 m-0 mt-4">
          <NotificationItems
            notifications={notifications}
            onMarkAsRead={onMarkAsRead}
          />
        </TabsContent>

        <TabsContent value="unread" className="flex-1 m-0 mt-4">
          <NotificationItems
            notifications={unreadNotifications}
            onMarkAsRead={onMarkAsRead}
          />
        </TabsContent>

        <TabsContent value="read" className="flex-1 m-0 mt-4">
          <NotificationItems
            notifications={readNotifications}
            onMarkAsRead={onMarkAsRead}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function NotificationItems({
  notifications,
  onMarkAsRead,
}: {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
}) {
  if (notifications.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        暫無通知
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 px-4 pb-4">
        {notifications.map((notification) => {
          const Icon = notificationIcons[notification.type];
          const iconColor = notificationColors[notification.type];
          return (
            <div
              key={notification.id}
              className={cn(
                "p-4 rounded-lg border transition-colors",
                notification.isRead
                  ? "bg-background border-gray-200"
                  : "bg-primary/5 border-primary/20"
              )}
              onClick={() => !notification.isRead && onMarkAsRead(notification.id)}
            >
              <div className="flex items-start gap-3">
                <div className={cn("p-2 rounded-full bg-gray-100", iconColor)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">{notification.title}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                          locale: zhTW,
                        })}
                      </span>
                      {!notification.isRead && (
                        <Badge variant="destructive" className="h-2 w-2 p-0 rounded-full" />
                      )}
                    </div>
                  </div>
                  {notification.relatedProjectTitle && (
                    <p className="text-sm text-gray-600 mt-0.5">
                      {notification.relatedProjectTitle}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">{notification.message}</p>
                  {notification.relatedUrl && (
                    <Link
                      to={notification.relatedUrl}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-2"
                    >
                      查看詳情
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
