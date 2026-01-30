import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Clock, CheckCircle, XCircle, DollarSign, Calendar, Eye } from "lucide-react";
import { format } from "date-fns";
import type { Project } from "@/types/projects";
import { cn } from "@/lib/utils";

interface ChangeRequest {
  id: string;
  code: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  requested_by: string;
  requested_by_role: "client" | "freelancer";
  created_at: string;
  additional_budget: number | null;
  additional_days: number | null;
  new_milestone: string | null;
  client_approved: boolean;
  freelancer_approved: boolean;
}

const mockChangeRequests: ChangeRequest[] = [
  {
    id: "1",
    code: "CR-001",
    title: "新增購物車功能",
    description: "客戶希望在系統中加入購物車功能，以便使用者可以將多個商品加入購物車後一次結帳。",
    status: "pending",
    requested_by: "TechCorp",
    requested_by_role: "client",
    created_at: "2026-01-25T10:00:00Z",
    additional_budget: 15000,
    additional_days: 5,
    new_milestone: "M3.5 購物車開發",
    client_approved: true,
    freelancer_approved: false,
  },
  {
    id: "2",
    code: "CR-002",
    title: "調整報表格式",
    description: "將月報表格式從 PDF 改為可編輯的 Excel 格式，方便後續數據分析。",
    status: "approved",
    requested_by: "王小明",
    requested_by_role: "freelancer",
    created_at: "2026-01-22T14:30:00Z",
    additional_budget: null,
    additional_days: 2,
    new_milestone: null,
    client_approved: true,
    freelancer_approved: true,
  },
];

const statusConfig = {
  pending: { label: "待審核", color: "bg-amber-100 text-amber-700", icon: Clock },
  approved: { label: "已通過", color: "bg-green-100 text-green-700", icon: CheckCircle },
  rejected: { label: "已拒絕", color: "bg-red-100 text-red-700", icon: XCircle },
};

export default function RoomChanges() {
  const { project } = useOutletContext<{ project: Project }>();
  const [changes] = useState(mockChangeRequests);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedChange, setSelectedChange] = useState<ChangeRequest | null>(null);
  const [newChange, setNewChange] = useState({
    title: "",
    description: "",
    additional_budget: "",
    additional_days: "",
    new_milestone: "",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">變更請求管理</h2>
          <p className="text-sm text-gray-500">管理專案範圍與需求變更</p>
        </div>
        <Button onClick={() => setCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          發起新變更請求
        </Button>
      </div>

      {/* Change Request List */}
      <div className="space-y-4">
        {changes.map((change) => {
          const StatusIcon = statusConfig[change.status].icon;
          return (
            <Card key={change.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                  {/* Main Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-sm text-gray-500">{change.code}</span>
                      <h3 className="font-medium text-gray-900">{change.title}</h3>
                      <Badge className={statusConfig[change.status].color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig[change.status].label}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {change.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>發起人：{change.requested_by}</span>
                      <span>發起時間：{format(new Date(change.created_at), "yyyy-MM-dd")}</span>
                    </div>
                  </div>

                  {/* Impact Assessment */}
                  <div className="lg:w-56 space-y-2">
                    <p className="text-xs font-medium text-gray-500 mb-2">影響評估</p>
                    {change.additional_budget && (
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span>追加金額：</span>
                        <span className="font-medium text-primary-600">
                          NT$ {change.additional_budget.toLocaleString()}
                        </span>
                      </div>
                    )}
                    {change.additional_days && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>延長工期：</span>
                        <span className="font-medium">+{change.additional_days} 天</span>
                      </div>
                    )}
                    {change.new_milestone && (
                      <div className="text-sm text-gray-600">
                        新增里程碑：{change.new_milestone}
                      </div>
                    )}
                  </div>

                  {/* Approval Status & Actions */}
                  <div className="lg:w-48 space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        {change.client_approved ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <Clock className="w-4 h-4 text-gray-400" />
                        )}
                        <span>案主：{change.client_approved ? "已同意" : "待確認"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        {change.freelancer_approved ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <Clock className="w-4 h-4 text-gray-400" />
                        )}
                        <span>接案者：{change.freelancer_approved ? "已同意" : "待確認"}</span>
                      </div>
                    </div>
                    {change.status === "pending" && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedChange(change)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          詳情
                        </Button>
                        <Button size="sm" variant="default">
                          接受
                        </Button>
                        <Button size="sm" variant="outline">
                          拒絕
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {changes.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">目前沒有變更請求</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create Change Request Modal */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>發起變更請求</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="mb-2 block">變更標題 *</Label>
              <Input
                placeholder="簡述變更內容"
                value={newChange.title}
                onChange={(e) => setNewChange({ ...newChange, title: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-2 block">變更說明 *</Label>
              <Textarea
                placeholder="詳細說明變更原因與內容..."
                rows={4}
                value={newChange.description}
                onChange={(e) => setNewChange({ ...newChange, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-2 block">追加金額</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={newChange.additional_budget}
                  onChange={(e) => setNewChange({ ...newChange, additional_budget: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-2 block">延長天數</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={newChange.additional_days}
                  onChange={(e) => setNewChange({ ...newChange, additional_days: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="mb-2 block">新增里程碑（選填）</Label>
              <Input
                placeholder="例：M3.5 購物車開發"
                value={newChange.new_milestone}
                onChange={(e) => setNewChange({ ...newChange, new_milestone: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateModalOpen(false)}>
              取消
            </Button>
            <Button
              disabled={!newChange.title.trim() || !newChange.description.trim()}
              onClick={() => setCreateModalOpen(false)}
            >
              提交請求
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
