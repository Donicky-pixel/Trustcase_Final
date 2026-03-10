import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Inbox, Bell, MessageSquare, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Conversation } from "@/types/messages";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";

interface MessagesSidebarProps {
  conversations: Conversation[];
  inboxUnreadCount: number;
  notificationsUnreadCount: number;
  selectedConversationId?: string;
  onConversationSelect: (id: string) => void;
  onSearch: (query: string) => void;
}

export function MessagesSidebar({
  conversations,
  inboxUnreadCount,
  notificationsUnreadCount,
  selectedConversationId,
  onConversationSelect,
  onSearch,
}: MessagesSidebarProps) {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch(value);
  };

  const navItems = [
    {
      href: "/messages/inbox",
      label: "收件匣",
      icon: Inbox,
      count: inboxUnreadCount,
    },
    {
      href: "/messages/notifications",
      label: "系統通知",
      icon: Bell,
      count: notificationsUnreadCount,
    },
    {
      href: "/messages/threads",
      label: "專案討論",
      icon: MessageSquare,
    },
  ];

  return (
    <div className="w-full md:w-80 bg-background border-r border-gray-200 flex flex-col h-full">
      {/* Search */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="搜尋訊息..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Navigation Tabs (修改重點：改為垂直排列) */}
      <div className="flex flex-col gap-1 p-2 border-b border-gray-200">
        {navItems.map((item) => {
          // 判斷是否包含該路徑 (讓子路徑也能亮起) 或是完全相等
          const isActive = location.pathname === item.href; 
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                // 修改樣式：寬度滿版、靠左對齊、圓角、內距
                "w-full flex items-center justify-start gap-3 px-3 py-2 text-sm font-medium transition-colors rounded-md",
                isActive
                  ? "bg-primary/10 text-primary" // 選中狀態：淺色背景 + 主色文字
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100" // 一般狀態
              )}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              
              {/* Badge 數量顯示 */}
              {item.count !== undefined && item.count > 0 && (
                <Badge variant="destructive" className="ml-auto h-5 px-1.5 min-w-5 text-xs flex items-center justify-center">
                  {item.count > 99 ? "99+" : item.count}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>

      {/* Recent Conversations */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="px-4 py-3 text-sm font-medium text-gray-500">
          最近對話
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-1 px-2 pb-4">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => onConversationSelect(conversation.id)}
                className={cn(
                  "w-full flex items-start gap-3 p-3 rounded-lg text-left transition-colors",
                  selectedConversationId === conversation.id
                    ? "bg-primary/10"
                    : "hover:bg-gray-100"
                )}
              >
                <Avatar className="h-10 w-10 flex-shrink-0">
                  <AvatarImage src={conversation.participantAvatar} />
                  <AvatarFallback>
                    {conversation.participantName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-gray-900 truncate">
                      @{conversation.participantName}
                    </span>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {formatDistanceToNow(new Date(conversation.lastMessageAt), {
                        addSuffix: false,
                        locale: zhTW,
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate mt-0.5">
                    {conversation.lastMessage}
                  </p>
                  {conversation.unreadCount > 0 && (
                    <Badge variant="destructive" className="mt-1 h-5 text-xs">
                      ● {conversation.unreadCount} 則未讀
                    </Badge>
                  )}
                </div>
              </button>
            ))}
            {conversations.length === 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">
                尚無對話
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Settings Link */}
      <div className="border-t border-gray-200 p-4">
        <Link
          to="/messages/settings"
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <Settings className="h-4 w-4" />
          通知設定
        </Link>
      </div>
    </div>
  );
}
