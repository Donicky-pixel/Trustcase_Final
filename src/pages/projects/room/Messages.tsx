import { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Image as ImageIcon } from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  content: string;
  created_at: string;
  is_me: boolean;
}

// Mock messages
const mockMessages: Message[] = [
  {
    id: "1",
    sender_id: "client-1",
    sender_name: "TechCorp",
    content: "大家好，專案已經正式開始了，請大家按照里程碑時程進行。",
    created_at: "2026-01-15T10:00:00Z",
    is_me: false,
  },
  {
    id: "2",
    sender_id: "me",
    sender_name: "Alice Chen",
    content: "收到！我已經開始進行 M1 的需求確認，預計明天會整理好需求文件。",
    created_at: "2026-01-15T10:05:00Z",
    is_me: true,
  },
  {
    id: "3",
    sender_id: "user-2",
    sender_name: "Bob Wang",
    content: "好的，後端架構我也會同步規劃，有問題隨時在這邊討論。",
    created_at: "2026-01-15T10:10:00Z",
    is_me: false,
  },
  {
    id: "4",
    sender_id: "client-1",
    sender_name: "TechCorp",
    content: "太好了！有任何技術問題或需求不清楚的地方，請隨時提出。",
    created_at: "2026-01-15T10:15:00Z",
    is_me: false,
  },
  {
    id: "5",
    sender_id: "me",
    sender_name: "Alice Chen",
    content: "請問商品管理的多語系需求，是要支援哪些語言？只有中英文嗎？",
    created_at: "2026-01-16T09:00:00Z",
    is_me: true,
  },
  {
    id: "6",
    sender_id: "client-1",
    sender_name: "TechCorp",
    content: "目前先支援繁體中文和英文就好，之後可能會加日文，但第一階段不需要。",
    created_at: "2026-01-16T09:30:00Z",
    is_me: false,
  },
  {
    id: "7",
    sender_id: "me",
    sender_name: "Alice Chen",
    content: "了解，那我會先用 i18n 的架構來設計，之後擴充會比較容易。",
    created_at: "2026-01-16T09:35:00Z",
    is_me: true,
  },
];

export default function RoomMessages() {
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom on mount
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: String(Date.now()),
      sender_id: "me",
      sender_name: "Alice Chen",
      content: newMessage,
      created_at: new Date().toISOString(),
      is_me: true,
    };

    setMessages((prev) => [...prev, message]);
    setNewMessage("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce<{ date: string; messages: Message[] }[]>(
    (groups, message) => {
      const date = format(new Date(message.created_at), "yyyy-MM-dd");
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.date === date) {
        lastGroup.messages.push(message);
      } else {
        groups.push({ date, messages: [message] });
      }
      return groups;
    },
    []
  );

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="text-lg">專案討論區</CardTitle>
      </CardHeader>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {groupedMessages.map((group) => (
            <div key={group.date}>
              {/* Date Separator */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="text-xs text-gray-400">
                  {format(new Date(group.date), "yyyy 年 MM 月 dd 日", { locale: zhTW })}
                </span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              {/* Messages */}
              <div className="space-y-4">
                {group.messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-3",
                      message.is_me ? "flex-row-reverse" : ""
                    )}
                  >
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarImage src={message.sender_avatar} />
                      <AvatarFallback className="bg-primary-100 text-primary-600 text-sm">
                        {message.sender_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={cn(
                        "max-w-[70%]",
                        message.is_me ? "text-right" : ""
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center gap-2 mb-1",
                          message.is_me ? "flex-row-reverse" : ""
                        )}
                      >
                        <span className="text-sm font-medium text-gray-900">
                          {message.sender_name}
                        </span>
                        <span className="text-xs text-gray-400">
                          {format(new Date(message.created_at), "HH:mm")}
                        </span>
                      </div>
                      <div
                        className={cn(
                          "inline-block px-4 py-2 rounded-2xl",
                          message.is_me
                            ? "bg-primary-600 text-white rounded-br-md"
                            : "bg-gray-100 text-gray-900 rounded-bl-md"
                        )}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-gray-400">
            <Paperclip className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-gray-400">
            <ImageIcon className="w-5 h-5" />
          </Button>
          <Input
            placeholder="輸入訊息..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={!newMessage.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
