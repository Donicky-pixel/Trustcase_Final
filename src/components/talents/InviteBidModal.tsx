import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Project {
  id: string;
  title: string;
}

interface InviteBidModalProps {
  isOpen: boolean;
  onClose: () => void;
  talentName: string;
  talentId: string;
  projects: Project[];
  onSubmit: (projectId: string, message: string) => void;
  isLoading?: boolean;
}

export function InviteBidModal({
  isOpen,
  onClose,
  talentName,
  talentId,
  projects,
  onSubmit,
  isLoading = false,
}: InviteBidModalProps) {
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    if (selectedProject && message.trim()) {
      onSubmit(selectedProject, message);
    }
  };

  const handleClose = () => {
    setSelectedProject("");
    setMessage("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>邀請 {talentName} 投標</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="project">選擇案件</Label>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger id="project">
                <SelectValue placeholder="選擇要邀請投標的案件" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {projects.length === 0 && (
              <p className="text-caption text-gray-500">
                您目前沒有正在招募的案件
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">邀請訊息</Label>
            <Textarea
              id="message"
              placeholder={`嗨 ${talentName}，我對你的經歷很有興趣，想邀請你投標這個案件...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedProject || !message.trim() || isLoading}
          >
            {isLoading ? "送出中..." : "送出邀請"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
