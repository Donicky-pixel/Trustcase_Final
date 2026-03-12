// src/pages/projects/room/Messages.tsx
// Bug #2 Fix：改用後端 API 持久化，切換 Tab 不再遺失訊息
import { useState, useRef, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Image as ImageIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import type { Project } from "@/types/projects";

interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  content: string;
  created_at: string;
  is_me: boolean;
}

export default function RoomMessages() {
  const { project } = useOutletContext<{ project: Project }>();
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 讀取訊息（mount + 輪詢）────────────────────────────────
  const fetchMessages = useCallback(async () => {
    if (!project?.id) return;
    try {
      const resp = await api.get("/projects/" + project.id + "/messages");
      const data: any[] = Array.isArray(resp.data) ? resp.data : (resp.data?.messages ?? []);
      const myId = profile?.id ?? profile?.clerk_user_id ?? "";
      const mapped: Message[] = data.map((msg: any) => ({
        id: msg.id,
        sender_id: msg.sender_id ?? msg.user_id ?? "",
        sender_name: msg.sender_name ?? msg.user?.display_name ?? msg.user?.full_name ?? "成員",
        sender_avatar: msg.sender_avatar ?? msg.user?.avatar_url,
        content: msg.content ?? msg.message ?? "",
        created_at: msg.created_at ?? msg.sent_at ?? new Date().toISOString(),
        is_me: (msg.sender_id ?? msg.user_id) === myId,
      }));
      setMessages(mapped);
    } catch {
      // 靜默失敗，保留目前已有訊息
    } finally {
      setLoading(false);
    }
  }, [project?.id, profile?.id, profile?.clerk_user_id]);

  // 首次載入
  useEffect(() => {
    setLoading(true);
    fetchMessages();
  }, [fetchMessages]);

  // 每 5 秒輪詢新訊息
  useEffect(() => {
    pollingRef.current = setInterval(fetchMessages, 5000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [fetchMessages]);

  // 訊息更新時自動捲到底
  useEffect(() => {
    if (scrollAreaRef.current) {
      const el = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  // ── 發送訊息 ──────────────────────────────────────────────
  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    const content = newMessage.trim();
    setNewMessage("");
    setSending(true);

    // 樂觀更新：先在本地顯示
    const tempId = "temp-" + Date.now();
    const tempMsg: Message = {
      id: tempId,
      sender_id: profile?.id ?? "me",
      sender_name: profile?.display_name ?? profile?.full_name ?? "我",
      content,
      created_at: new Date().toISOString(),
      is_me: true,
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      await api.post("/projects/" + project.id + "/messages", { content });
      // 重新拉取以取得後端確認的 id 與時間戳
      await fetchMessages();
    } catch {
      // 若送出失敗，移除樂觀更新的訊息
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setNewMessage(content); // 把訊息塞回輸入框
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── 按日期分組 ────────────────────────────────────────────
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

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        {loading ? (
          <div className="flex items-center justify-center h-40 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> 載入訊息中...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
            還沒有訊息，開始討論吧！
          </div>
        ) : (
          <div className="space-y-6">
            {groupedMessages.map((group) => (
              <div key={group.date}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-400">
                    {format(new Date(group.date), "yyyy 年 MM 月 dd 日", { locale: zhTW })}
                  </span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <div className="space-y-4">
                  {group.messages.map((message) => (
                    <div key={message.id} className={cn("flex gap-3", message.is_me ? "flex-row-reverse" : "")}>
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="bg-primary-100 text-primary-600 text-sm">
                          {message.sender_name?.[0] ?? "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className={cn("max-w-[70%]", message.is_me ? "text-right" : "")}>
                        <div className={cn("flex items-center gap-2 mb-1", message.is_me ? "flex-row-reverse" : "")}>
                          <span className="text-sm font-medium text-gray-900">{message.sender_name}</span>
                          <span className="text-xs text-gray-400">{format(new Date(message.created_at), "HH:mm")}</span>
                        </div>
                        <div className={cn(
                          "inline-block px-4 py-2 rounded-2xl",
                          message.is_me ? "bg-primary-600 text-white rounded-br-md" : "bg-gray-100 text-gray-900 rounded-bl-md",
                          message.id.startsWith("temp-") ? "opacity-60" : ""
                        )}>
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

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
            disabled={sending}
          />
          <Button onClick={handleSend} disabled={!newMessage.trim() || sending}>
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </Card>
  );
}
