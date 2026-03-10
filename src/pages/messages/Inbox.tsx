import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MessagesLayoutAuth } from "@/components/messages/MessagesLayoutAuth";
import { MessagesSidebar } from "@/components/messages/MessagesSidebar";
import { ConversationView } from "@/components/messages/ConversationView";
import { Conversation, Message } from "@/types/messages";
import { useIsMobile } from "@/hooks/use-mobile";

// Mock data
const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    participantId: "user-1",
    participantName: "Alice Chen",
    participantRole: "Full-stack Developer",
    participantRankTier: "diamond",
    lastMessage: "關於電商後台的規格確認...",
    lastMessageAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    unreadCount: 3,
  },
  {
    id: "conv-2",
    participantId: "user-2",
    participantName: "Bob Wang",
    participantRole: "UI/UX Designer",
    participantRankTier: "platinum",
    lastMessage: "好的，我明天會提交交付物",
    lastMessageAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    unreadCount: 0,
  },
  {
    id: "conv-3",
    participantId: "user-3",
    participantName: "TechCorp",
    lastMessage: "謝謝你的投標，我們正在評估中...",
    lastMessageAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    unreadCount: 0,
  },
];

const mockMessages: Record<string, Message[]> = {
  "conv-1": [
    {
      id: "msg-1",
      conversationId: "conv-1",
      senderId: "user-1",
      content: "關於電商後台的規格確認，我想確認幾個問題：\n1. 商品分類是否需要多層級？\n2. 訂單狀態有哪些？",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "msg-2",
      conversationId: "conv-1",
      senderId: "current-user",
      content: "好問題！\n1. 是的，需要支援三層分類\n2. 訂單狀態：待付款、待出貨、已出貨、已完成、已取消、退貨中",
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "msg-3",
      conversationId: "conv-1",
      senderId: "user-1",
      content: "收到，我會更新規格書。",
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      isRead: false,
    },
  ],
  "conv-2": [
    {
      id: "msg-4",
      conversationId: "conv-2",
      senderId: "current-user",
      content: "請問 M2 的設計稿進度如何？",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
    {
      id: "msg-5",
      conversationId: "conv-2",
      senderId: "user-2",
      content: "好的，我明天會提交交付物",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    },
  ],
};

export default function MessagesInbox() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversationId, setSelectedConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    document.title = "收件匣 - TrustCase";
  }, []);

  useEffect(() => {
    if (selectedConversationId) {
      setMessages(mockMessages[selectedConversationId] || []);
    }
  }, [selectedConversationId]);

  const handleConversationSelect = (id: string) => {
    setSelectedConversationId(id);
    // Mark as read
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSearch = (query: string) => {
    if (query) {
      const filtered = mockConversations.filter(
        (c) =>
          c.participantName.toLowerCase().includes(query.toLowerCase()) ||
          c.lastMessage.toLowerCase().includes(query.toLowerCase())
      );
      setConversations(filtered);
    } else {
      setConversations(mockConversations);
    }
  };

  const handleSendMessage = (content: string) => {
    if (!selectedConversationId) return;
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: selectedConversationId,
      senderId: "current-user",
      content,
      createdAt: new Date().toISOString(),
      isRead: true,
    };
    setMessages((prev) => [...prev, newMessage]);
    // Update last message in conversation
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedConversationId
          ? { ...c, lastMessage: content, lastMessageAt: newMessage.createdAt }
          : c
      )
    );
  };

  const selectedConversation = conversations.find(
    (c) => c.id === selectedConversationId
  );
  const inboxUnreadCount = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  // Mobile: show either list or conversation
  if (isMobile) {
    if (selectedConversationId) {
      return (
        <MessagesLayoutAuth>
          <div className="flex flex-col h-[calc(100vh-280px)]">
            <button
              onClick={() => setSelectedConversationId(undefined)}
              className="p-2 text-primary hover:underline text-left"
            >
              ← 返回列表
            </button>
            <ConversationView
              conversation={selectedConversation || null}
              messages={messages}
              currentUserId="current-user"
              onSendMessage={handleSendMessage}
            />
          </div>
        </MessagesLayoutAuth>
      );
    }
    return (
      <MessagesLayoutAuth>
        <div className="h-[calc(100vh-280px)]">
          <MessagesSidebar
            conversations={conversations}
            inboxUnreadCount={inboxUnreadCount}
            notificationsUnreadCount={5}
            selectedConversationId={selectedConversationId}
            onConversationSelect={handleConversationSelect}
            onSearch={handleSearch}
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
          conversations={conversations}
          inboxUnreadCount={inboxUnreadCount}
          notificationsUnreadCount={5}
          selectedConversationId={selectedConversationId}
          onConversationSelect={handleConversationSelect}
          onSearch={handleSearch}
        />
        <ConversationView
          conversation={selectedConversation || null}
          messages={messages}
          currentUserId="current-user"
          onSendMessage={handleSendMessage}
        />
      </div>
    </MessagesLayoutAuth>
  );
}
