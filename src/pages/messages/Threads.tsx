import { useState, useEffect } from "react";
import { MessagesLayoutAuth } from "@/components/messages/MessagesLayoutAuth";
import { MessagesSidebar } from "@/components/messages/MessagesSidebar";
import { ThreadList } from "@/components/messages/ThreadList";
import { ProjectThread, Conversation } from "@/types/messages";
import { useIsMobile } from "@/hooks/use-mobile";

// Mock data
const mockProjects = [
  { id: "proj-1", title: "電商後台管理系統" },
  { id: "proj-2", title: "Logo 設計專案" },
  { id: "proj-3", title: "社群平台 App" },
];

const mockThreads: ProjectThread[] = [
  {
    id: "thread-1",
    projectId: "proj-1",
    projectTitle: "電商後台管理系統",
    title: "M3 前端開發",
    messageCount: 28,
    unreadCount: 3,
    lastUpdatedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
  },
  {
    id: "thread-2",
    projectId: "proj-1",
    projectTitle: "電商後台管理系統",
    title: "一般討論",
    messageCount: 45,
    unreadCount: 0,
    lastUpdatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "thread-3",
    projectId: "proj-1",
    projectTitle: "電商後台管理系統",
    title: "M2 UI/UX 設計",
    messageCount: 12,
    unreadCount: 0,
    lastUpdatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "thread-4",
    projectId: "proj-2",
    projectTitle: "Logo 設計專案",
    title: "設計討論",
    messageCount: 8,
    unreadCount: 2,
    lastUpdatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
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

export default function MessagesThreads() {
  const isMobile = useIsMobile();
  const [selectedProjectId, setSelectedProjectId] = useState("all");
  const [threads, setThreads] = useState<ProjectThread[]>(mockThreads);

  useEffect(() => {
    document.title = "專案討論 - TrustCase";
  }, []);

  useEffect(() => {
    if (selectedProjectId === "all") {
      setThreads(mockThreads);
    } else {
      setThreads(mockThreads.filter((t) => t.projectId === selectedProjectId));
    }
  }, [selectedProjectId]);

  const handleThreadSelect = (id: string) => {
    // Navigate to thread detail (would be implemented in project room)
    console.log("Selected thread:", id);
  };

  const inboxUnreadCount = mockConversations.reduce((sum, c) => sum + c.unreadCount, 0);

  // Mobile: show only thread list
  if (isMobile) {
    return (
      <MessagesLayoutAuth>
        <div className="h-[calc(100vh-280px)]">
          <MessagesSidebar
            conversations={mockConversations}
            inboxUnreadCount={inboxUnreadCount}
            notificationsUnreadCount={5}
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
          notificationsUnreadCount={5}
          onConversationSelect={() => {}}
          onSearch={() => {}}
        />
        <ThreadList
          threads={threads}
          projects={mockProjects}
          selectedProjectId={selectedProjectId}
          onProjectSelect={setSelectedProjectId}
          onThreadSelect={handleThreadSelect}
        />
      </div>
    </MessagesLayoutAuth>
  );
}
