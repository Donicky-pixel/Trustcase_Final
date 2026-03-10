import { MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProjectThread } from "@/types/messages";
import { formatDistanceToNow } from "date-fns";
import { zhTW } from "date-fns/locale";

interface ThreadListProps {
  threads: ProjectThread[];
  projects: { id: string; title: string }[];
  selectedProjectId: string;
  onProjectSelect: (id: string) => void;
  onThreadSelect: (id: string) => void;
}

export function ThreadList({
  threads,
  projects,
  selectedProjectId,
  onProjectSelect,
  onThreadSelect,
}: ThreadListProps) {
  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="text-lg font-semibold mb-3">專案討論</h2>
        <Select value={selectedProjectId} onValueChange={onProjectSelect}>
          <SelectTrigger>
            <SelectValue placeholder="選擇專案" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">所有專案</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Thread List */}
      <ScrollArea className="flex-1">
        <div className="space-y-2 p-4">
          {threads.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>暫無討論串</p>
            </div>
          ) : (
            threads.map((thread) => (
              <button
                key={thread.id}
                onClick={() => onThreadSelect(thread.id)}
                className="w-full p-4 rounded-lg border border-gray-200 hover:border-primary/50 hover:bg-gray-50 text-left transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10 text-primary">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm">{thread.title}</span>
                      {thread.unreadCount > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {thread.unreadCount} 則新訊息
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {thread.projectTitle}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                      <span>{thread.messageCount} 則訊息</span>
                      <span>·</span>
                      <span>
                        最後更新：
                        {formatDistanceToNow(new Date(thread.lastUpdatedAt), {
                          addSuffix: true,
                          locale: zhTW,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
