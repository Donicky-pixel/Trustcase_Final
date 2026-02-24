import { useState } from "react";
import { MilestoneCard } from "@/components/projects/MilestoneCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Milestone, AcceptanceCriteria } from "@/types/projects";

// Mock data
const mockMilestones: Milestone[] = [
  {
    id: "m1",
    project_id: "1",
    title: "M1: 需求確認",
    description: "確認所有功能需求與技術規格",
    percentage: 10,
    amount: 10000,
    estimated_days: 5,
    order_index: 0,
    status: "paid",
    deadline_at: null,
    delivered_at: "2026-01-20",
    approved_at: "2026-01-20",
    paid_at: "2026-01-21",
    created_at: "",
    updated_at: "",
  },
  {
    id: "m2",
    project_id: "1",
    title: "M2: UI/UX 設計",
    description: "完成所有頁面的 UI 設計稿",
    percentage: 20,
    amount: 20000,
    estimated_days: 10,
    order_index: 1,
    status: "approved",
    deadline_at: null,
    delivered_at: "2026-01-28",
    approved_at: "2026-01-29",
    paid_at: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "m3",
    project_id: "1",
    title: "M3: 前端開發",
    description: "完成所有前端頁面開發",
    percentage: 25,
    amount: 25000,
    estimated_days: 14,
    order_index: 2,
    status: "in_progress",
    deadline_at: "2026-02-15",
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "m4",
    project_id: "1",
    title: "M4: 後端開發",
    description: "完成所有 API 開發與資料庫設計",
    percentage: 30,
    amount: 30000,
    estimated_days: 14,
    order_index: 3,
    status: "pending",
    deadline_at: null,
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "m5",
    project_id: "1",
    title: "M5: 測試與上線",
    description: "完成整合測試與部署上線",
    percentage: 15,
    amount: 15000,
    estimated_days: 7,
    order_index: 4,
    status: "pending",
    deadline_at: null,
    delivered_at: null,
    approved_at: null,
    paid_at: null,
    created_at: "",
    updated_at: "",
  },
];

const mockCriteria: Record<string, AcceptanceCriteria[]> = {
  m3: [
    {
      id: "c1",
      project_id: "1",
      description: "所有頁面 HTML/CSS 完成",
      is_ai_generated: false,
      order_index: 0,
      created_at: "",
    },
    {
      id: "c2",
      project_id: "1",
      description: "RWD 適配正常",
      is_ai_generated: false,
      order_index: 1,
      created_at: "",
    },
    {
      id: "c3",
      project_id: "1",
      description: "互動效果實現",
      is_ai_generated: false,
      order_index: 2,
      created_at: "",
    },
  ],
};

/**
 * ✅ 里程碑 Stepper 進度條
 * - 進度線只會停在「已完成的那顆圓點」(不會超過)
 * - 已到達圓點 = bg-primary
 * - 未到達圓點 = 灰色
 */
function MilestoneProgressBar({
  completedCount,
  count,
}: {
  completedCount: number; // 已完成數量（你定義的完成狀態）
  count: number; // milestones.length
}) {
  const safeCount = Math.max(2, count);

  // activeIndex = 目前到達哪一顆點（0-based）
  // completedCount=1 => index 0 (0%)
  // completedCount=2 => index 1 (25%)
  // completedCount=5 => index 4 (100%)
  const activeIndex = Math.max(0, Math.min(safeCount - 1, completedCount - 1));
  const fillPercent = (activeIndex / (safeCount - 1)) * 100;

  return (
    <div className="relative w-full py-3">
      <div className="relative h-2 rounded-full bg-gray-200">
        {/* Fill：只到圓點中心 */}
        <div
          className="absolute left-0 top-0 h-2 rounded-full bg-primary"
          style={{ width: `${fillPercent}%` }}
        />

        {/* Dots */}
        {Array.from({ length: safeCount }).map((_, i) => {
          const left = (i / (safeCount - 1)) * 100;
          const isReached = i <= activeIndex;

          return (
            <div
              key={i}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left: `${left}%` }}
            >
              <div
                className={`w-3.5 h-3.5 rounded-full ring-2 ring-white ${
                  isReached ? "bg-primary" : "bg-gray-400"
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RoomMilestones() {
  const { toast } = useToast();
  const [milestones, setMilestones] = useState(mockMilestones);
  const [showDeliverModal, setShowDeliverModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>(
    null
  );
  const [deliveryDescription, setDeliveryDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFreelancer = true; // Would come from auth context

  // ✅ 已完成數量（依你原本定義：paid 或 approved 算完成）
  const completedCount = milestones.filter(
    (m) => m.status === "paid" || m.status === "approved"
  ).length;

  // 文字用百分比照算（2/5 = 40%）
  const progress = Math.round((completedCount / milestones.length) * 100);

  const handleDeliver = (milestoneId: string) => {
    setSelectedMilestone(milestoneId);
    setShowDeliverModal(true);
  };

  const handleSubmitDelivery = async () => {
    if (!deliveryDescription) {
      toast({ title: "請填寫交付說明", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));

    setMilestones((prev) =>
      prev.map((m) =>
        m.id === selectedMilestone
          ? {
              ...m,
              status: "delivered" as const,
              delivered_at: new Date().toISOString(),
            }
          : m
      )
    );

    setIsSubmitting(false);
    setShowDeliverModal(false);
    setDeliveryDescription("");
    toast({ title: "交付物已提交！等待案主驗收" });
  };

  const handleApprove = async (milestoneId: string) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              status: "approved" as const,
              approved_at: new Date().toISOString(),
            }
          : m
      )
    );
    toast({ title: "已通過驗收！款項將自動釋放" });
  };

  const handleRequestRevision = async (milestoneId: string) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === milestoneId
          ? { ...m, status: "revision_requested" as const }
          : m
      )
    );
    toast({ title: "已要求接案者修改" });
  };

  return (
    <div className="space-y-6">
      {/* Progress Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">整體進度</span>
            <span className="text-sm font-semibold text-gray-900">
              {progress}%
            </span>
          </div>

          {/* ✅ 改這裡：用 completedCount 控制「只到圓點」 */}
          <MilestoneProgressBar
            completedCount={completedCount}
            count={milestones.length}
          />

          <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
              已完成 {milestones.filter((m) => m.status === "paid").length}
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
              已驗收 {milestones.filter((m) => m.status === "approved").length}
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
              進行中{" "}
              {
                milestones.filter(
                  (m) => m.status === "in_progress" || m.status === "delivered"
                ).length
              }
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-gray-300"></div>
              待開始 {milestones.filter((m) => m.status === "pending").length}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Milestones List */}
      <div className="space-y-4">
        {milestones.map((milestone) => (
          <MilestoneCard
            key={milestone.id}
            milestone={milestone}
            criteria={mockCriteria[milestone.id]}
            isFreelancer={isFreelancer}
            onDeliver={handleDeliver}
            onApprove={handleApprove}
            onRequestRevision={handleRequestRevision}
          />
        ))}
      </div>

      {/* Deliver Modal */}
      <Dialog open={showDeliverModal} onOpenChange={setShowDeliverModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>提交交付物</DialogTitle>
            <DialogDescription>請填寫交付說明並上傳相關檔案</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="deliveryDesc">交付說明 *</Label>
              <Textarea
                id="deliveryDesc"
                placeholder="說明本階段的交付內容..."
                value={deliveryDescription}
                onChange={(e) => setDeliveryDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label>附件</Label>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">
                  拖曳檔案至此處或點擊上傳
                </p>
                <Button variant="outline" size="sm" className="mt-2">
                  選擇檔案
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeliverModal(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitDelivery} disabled={isSubmitting}>
              {isSubmitting ? "提交中..." : "提交交付物"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}