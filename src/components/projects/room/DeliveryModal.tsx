import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, Link as LinkIcon, FileText } from "lucide-react";
import type { Milestone } from "@/types/projects";

interface DeliveryModalProps {
  milestone: Milestone;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: DeliveryFormData) => void;
}

interface DeliveryFormData {
  description: string;
  gitRepoUrl: string;
  demoUrl: string;
  attachments: File[];
  confirmed: boolean;
}

export function DeliveryModal({
  milestone,
  open,
  onOpenChange,
  onSubmit,
}: DeliveryModalProps) {
  const [formData, setFormData] = useState<DeliveryFormData>({
    description: "",
    gitRepoUrl: "",
    demoUrl: "",
    attachments: [],
    confirmed: false,
  });

  const handleSubmit = () => {
    if (!formData.confirmed || !formData.description.trim()) return;
    onSubmit(formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            上傳 M{milestone.order_index} 交付物
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* File Upload */}
          <div>
            <Label className="flex items-center gap-2 mb-2">
              <Upload className="w-4 h-4" />
              檔案上傳
            </Label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-primary-300 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">
                拖曳檔案至此處，或 <span className="text-primary-600">選擇檔案</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                支援格式：zip, rar, pdf, doc, png, jpg
              </p>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              連結
            </Label>
            <div>
              <Label className="text-xs text-gray-500 mb-1 block">Git Repository</Label>
              <Input
                placeholder="https://github.com/..."
                value={formData.gitRepoUrl}
                onChange={(e) => setFormData({ ...formData, gitRepoUrl: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500 mb-1 block">Demo 網址</Label>
              <Input
                placeholder="https://staging.example.com"
                value={formData.demoUrl}
                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <Label className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4" />
              交付說明
            </Label>
            <Textarea
              placeholder="本次交付包含..."
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Confirmation */}
          <div className="flex items-start gap-2 pt-2">
            <Checkbox
              id="confirm"
              checked={formData.confirmed}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, confirmed: checked === true })
              }
            />
            <Label htmlFor="confirm" className="text-sm leading-tight cursor-pointer">
              我確認交付物符合里程碑驗收標準
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.confirmed || !formData.description.trim()}
          >
            提交交付物
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
