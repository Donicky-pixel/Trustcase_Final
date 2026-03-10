import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, ImageIcon, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Message, Conversation } from "@/types/messages";
import { format, isToday, isYesterday } from "date-fns";
import { zhTW } from "date-fns/locale";

interface ConversationViewProps {
  conversation: Conversation | null;
  messages: Message[];
  currentUserId: string;
  onSendMessage: (content: string) => void;
}

function formatMessageTime(dateString: string): string {
  const date = new Date(dateString);
  if (isToday(date)) {
    return `今天 ${format(date, "HH:mm")}`;
  }
  if (isYesterday(date)) {
    return `昨天 ${format(date, "HH:mm")}`;
  }
  return format(date, "MM/dd HH:mm", { locale: zhTW });
}

const rankTierLabels: Record<string, { label: string; color: string }> = {
  iron: { label: "鐵牌", color: "bg-gray-400" },
  bronze: { label: "銅牌", color: "bg-orange-400" },
  silver: { label: "銀牌", color: "bg-gray-300" },
  gold: { label: "金牌", color: "bg-yellow-400" },
  platinum: { label: "白金", color: "bg-cyan-400" },
  diamond: { label: "鑽石", color: "bg-blue-400" },
  master: { label: "大師", color: "bg-purple-400" },
  grandmaster: { label: "宗師", color: "bg-red-400" },
};

export function ConversationView({
  conversation,
  messages,
  currentUserId,
  onSendMessage,
}: ConversationViewProps) {
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue("");
      inputRef.current?.focus();
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <p className="text-lg font-medium">選擇一個對話開始聊天</p>
          <p className="text-sm mt-1">從左側列表選擇對話或開始新對話</p>
        </div>
      </div>
    );
  }

  const rankInfo = conversation.participantRankTier
    ? rankTierLabels[conversation.participantRankTier]
    : null;

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={conversation.participantAvatar} />
            <AvatarFallback>
              {conversation.participantName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">@{conversation.participantName}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {conversation.participantRole && (
                <span>{conversation.participantRole}</span>
              )}
              {rankInfo && (
                <Badge variant="secondary" className="text-xs">
                  <span className={cn("w-2 h-2 rounded-full mr-1", rankInfo.color)} />
                  {rankInfo.label}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>查看個人檔案</DropdownMenuItem>
            <DropdownMenuItem>封鎖用戶</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              刪除對話
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((message) => {
            const isOwn = message.senderId === currentUserId;
            return (
              <div
                key={message.id}
                className={cn("flex flex-col", isOwn ? "items-end" : "items-start")}
              >
                <span className="text-xs text-gray-500 mb-1">
                  {formatMessageTime(message.createdAt)}
                </span>
                <div
                  className={cn(
                    "max-w-[70%] rounded-lg px-4 py-2",
                    isOwn
                      ? "bg-primary text-primary-foreground"
                      : "bg-gray-100 text-gray-900"
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="輸入訊息..."
            className="flex-1"
          />
          <Button type="button" variant="ghost" size="icon">
            <Paperclip className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon">
            <ImageIcon className="h-4 w-4" />
          </Button>
          <Button type="submit" size="icon" disabled={!inputValue.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
