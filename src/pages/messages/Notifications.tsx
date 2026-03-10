import { useState, useEffect } from "react";
import { MessagesLayoutAuth } from "@/components/messages/MessagesLayoutAuth";
import { MessagesSidebar } from "@/components/messages/MessagesSidebar";
import { NotificationList } from "@/components/messages/NotificationList";
import { Notification, Conversation } from "@/types/messages";
import { useIsMobile } from "@/hooks/use-mobile";

// Mock data
const mockNotifications: Notification[] = [
  {
    id: "notif-1",
    type: "payment_received",
    title: "M2 款項 NT$30,000 已入帳",
    message: "您的 M2 里程碑款項已成功入帳至您的帳戶",
    relatedProjectId: "proj-1",
    relatedProjectTitle: "電商後台管理系統",
    relatedUrl: "/projects/proj-1/room/milestones",
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "notif-2",
    type: "bid_received",
    title: "你收到了一個新投標",
    message: "有人對您的專案提交了投標，請前往查看",
    relatedProjectId: "proj-2",
    relatedProjectTitle: "Logo 設計專案",
    relatedUrl: "/projects/proj-2/room/candidates",
    isRead: false,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "notif-3",
    type: "milestone_approved",
    title: "案主已驗收通過 M2",
    message: "您的 M2 交付物已通過驗收",
    relatedProjectId: "proj-1",
    relatedProjectTitle: "電商後台管理系統",
    relatedUrl: "/projects/proj-1/room/milestones",
    isRead: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "notif-4",
    type: "team_invite",
    title: "你收到了組隊邀請",
    message: "Sophie Lin 邀請你加入「電商平台開發團隊」",
    relatedUrl: "/lobby/room-1",
    isRead: false,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "notif-5",
    type: "project_status",
    title: "「電商後台」已進入 M3 階段",
    message: "專案已進入下一個里程碑",
    relatedProjectId: "proj-1",
    relatedProjectTitle: "電商後台管理系統",
    relatedUrl: "/projects/proj-1/room",
    isRead: false,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "notif-6",
    type: "system_announcement",
    title: "平台功能更新通知",
    message: "我們新增了訊息中心功能，快來體驗吧！",
    isRead: true,
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  },
];

const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    participantId: "user-1",
    participantName: "Alice Chen",
    lastMessage: "關於電商後台的規格確認...",
    lastMessageAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    unreadCount: 3,
  },
];

export default function MessagesNotifications() {
  const isMobile = useIsMobile();
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  useEffect(() => {
    document.title = "系統通知 - TrustCase";
  }, []);

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const inboxUnreadCount = mockConversations.reduce((sum, c) => sum + c.unreadCount, 0);
  const notificationsUnreadCount = notifications.filter((n) => !n.isRead).length;

  // Mobile: show only notification list
  if (isMobile) {
    return (
      <MessagesLayoutAuth>
        <div className="h-[calc(100vh-280px)]">
          <MessagesSidebar
            conversations={mockConversations}
            inboxUnreadCount={inboxUnreadCount}
            notificationsUnreadCount={notificationsUnreadCount}
            onConversationSelect={() => {}}
            onSearch={() => {}}
          />
        </div>
      </MessagesLayoutAuth>
    );
  }

  // Desktop: side-by-side
  return (
    <MessagesLayoutAuth>
      <div className="flex h-[calc(100vh-280px)] border border-gray-200 rounded-lg overflow-hidden">
        <MessagesSidebar
          conversations={mockConversations}
          inboxUnreadCount={inboxUnreadCount}
          notificationsUnreadCount={notificationsUnreadCount}
          onConversationSelect={() => {}}
          onSearch={() => {}}
        />
        <NotificationList
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
        />
      </div>
    </MessagesLayoutAuth>
  );
}
