// src/pages/projects/room/Messages.tsx
import { useState, useRef, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Image as ImageIcon, Loader2, Download, FileText } from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
import { filesApi } from "@/api/files.api";
import type { Project } from "@/types/projects";

// ── 訊息附件格式 ──────────────────────────────────────────────
interface Attachment {
  _attach: "image" | "file";
  file_id: string;
  filename: string;
  file_size?: number;
}

function parseAttachment(content: string): Attachment | null {
  try {
    const parsed = JSON.parse(content);
    if (parsed._attach === "image" || parsed._attach === "file") return parsed as Attachment;
  } catch {}
  return null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

// ── 圖片附件：懶載 presigned URL ──────────────────────────────
function ImageAttachment({ attach, isMe }: { attach: Attachment; isMe: boolean }) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    filesApi.getDownloadUrl(attach.file_id)
      .then((r) => setSrc(r.download_url))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [attach.file_id]);

  return (
    <div className="max-w-[220px]">
      {loading ? (
        <div className="w-[220px] h-[160px] bg-gray-200 rounded-xl flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
        </div>
      ) : src ? (
        <img
          src={src}
          alt={attach.filename}
          className="rounded-xl max-w-[220px] max-h-[300px] object-cover cursor-pointer"
          onClick={() => window.open(src, "_blank")}
        />
      ) : (
        <div className="w-[220px] h-[80px] bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-400">
          圖片無法載入
        </div>
      )}
      <p className={cn("text-[10px] mt-1 truncate", isMe ? "text-primary-200 text-right" : "text-gray-400")}>
        {attach.filename}
      </p>
    </div>
  );
}

// ── 檔案附件：點擊下載 ────────────────────────────────────────
function FileAttachment({ attach, isMe }: { attach: Attachment; isMe: boolean }) {
  const [downloading, setDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const result = await filesApi.getDownloadUrl(attach.file_id);
      const link = document.createElement("a");
      link.href = result.download_url;
      link.download = attach.filename;
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    } catch {
      toast({ title: "下載失敗，請重試", variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={downloading}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors text-left",
        isMe
          ? "border-primary-400 bg-primary-500 hover:bg-primary-400 text-white"
          : "border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
      )}
    >
      {downloading
        ? <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
        : <FileText className="w-4 h-4 flex-shrink-0" />}
      <div className="min-w-0">
        <p className="text-sm font-medium truncate max-w-[180px]">{attach.filename}</p>
        {attach.file_size && (
          <p className={cn("text-[10px]", isMe ? "text-primary-200" : "text-gray-400")}>
            {formatFileSize(attach.file_size)}
          </p>
        )}
      </div>
      <Download className="w-3 h-3 flex-shrink-0 ml-1" />
    </button>
  );
}

// ── 主元件 ─────────────────────────────────────────────────────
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
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploadingType, setUploadingType] = useState<"image" | "file" | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    } catch (err: any) {
      // 404/410 = 專案或端點不存在 → 停止輪詢，避免持續打無效請求
      const status = err?.response?.status;
      if (status === 404 || status === 410) {
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
      }
      // 其餘錯誤靜默失敗，保留目前已有訊息
    } finally {
      setLoading(false);
    }
  }, [project?.id, profile?.id, profile?.clerk_user_id]);

  useEffect(() => {
    setLoading(true);
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    pollingRef.current = setInterval(fetchMessages, 5000);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [fetchMessages]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const el = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  // ── 發送文字訊息 ───────────────────────────────────────────
  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    const content = newMessage.trim();
    setNewMessage("");
    setSending(true);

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
      await fetchMessages();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setNewMessage(content);
    } finally {
      setSending(false);
    }
  };

  // ── 上傳附件並發送訊息 ─────────────────────────────────────
  const handleAttachUpload = async (file: File, type: "image" | "file") => {
    setUploadingType(type);
    try {
      const uploaded = await filesApi.uploadProjectFile(file, project.id);
      const content = JSON.stringify({
        _attach: type,
        file_id: uploaded.id,
        filename: uploaded.file_name || (uploaded as any).filename || file.name,
        file_size: uploaded.file_size,
      });
      await api.post("/projects/" + project.id + "/messages", { content });
      await fetchMessages();
    } catch {
      toast({ title: "上傳失敗，請重試", variant: "destructive" });
    } finally {
      setUploadingType(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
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
                  {group.messages.map((message) => {
                    const attach = parseAttachment(message.content);
                    return (
                      <div key={message.id} className={cn("flex gap-3", message.is_me ? "flex-row-reverse" : "")}>
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src={message.sender_avatar} alt={message.sender_name} />
                          <AvatarFallback className="bg-primary-100 text-primary-600 text-sm">
                            {message.sender_name?.[0] ?? "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn("max-w-[70%]", message.is_me ? "text-right" : "")}>
                          <div className={cn("flex items-center gap-2 mb-1", message.is_me ? "flex-row-reverse" : "")}>
                            <span className="text-sm font-medium text-gray-900">{message.sender_name}</span>
                            <span className="text-xs text-gray-400">{format(new Date(message.created_at), "HH:mm")}</span>
                          </div>
                          {attach ? (
                            <div className={cn(message.id.startsWith("temp-") ? "opacity-60" : "")}>
                              {attach._attach === "image"
                                ? <ImageAttachment attach={attach} isMe={message.is_me} />
                                : <FileAttachment attach={attach} isMe={message.is_me} />}
                            </div>
                          ) : (
                            <div className={cn(
                              "inline-block px-4 py-2 rounded-2xl",
                              message.is_me ? "bg-primary-600 text-white rounded-br-md" : "bg-gray-100 text-gray-900 rounded-bl-md",
                              message.id.startsWith("temp-") ? "opacity-60" : ""
                            )}>
                              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t">
        {/* 隱藏的 file input */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleAttachUpload(file, "image");
            e.target.value = "";
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="*/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleAttachUpload(file, "file");
            e.target.value = "";
          }}
        />
        <div className="flex items-center gap-2">
          <Button
            variant="ghost" size="icon"
            className="text-gray-400 hover:text-gray-600"
            disabled={!!uploadingType}
            onClick={() => fileInputRef.current?.click()}
            title="上傳檔案"
          >
            {uploadingType === "file" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
          </Button>
          <Button
            variant="ghost" size="icon"
            className="text-gray-400 hover:text-gray-600"
            disabled={!!uploadingType}
            onClick={() => imageInputRef.current?.click()}
            title="上傳圖片"
          >
            {uploadingType === "image" ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
          </Button>
          <Input
            placeholder="輸入訊息..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
            disabled={sending || !!uploadingType}
          />
          <Button onClick={handleSend} disabled={!newMessage.trim() || sending || !!uploadingType}>
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </Card>
  );
}
