import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText, CheckCircle, Clock, Lock, Download, PenLine } from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import type { Project, Milestone } from "@/types/projects";
import { EscrowCard } from "@/components/projects/room/EscrowCard";

// Mock contract data
const mockContract = {
  id: "TC-2026-001234",
  status: "active" as const, // draft | pending_signature | active | completed
  client_signed: true,
  client_signed_at: "2026-01-18T14:30:00Z",
  freelancer_signed: true,
  freelancer_signed_at: "2026-01-18T15:45:00Z",
  total_amount: 85000,
  start_date: "2026-01-20",
  end_date: "2026-03-02",
  client_name: "TechCorp 有限公司",
  freelancer_name: "王小明",
};

const mockMilestones: Pick<Milestone, "id" | "title" | "amount" | "percentage" | "status">[] = [
  { id: "m1", title: "需求確認", amount: 8500, percentage: 10, status: "paid" },
  { id: "m2", title: "UI設計", amount: 17000, percentage: 20, status: "paid" },
  { id: "m3", title: "前端開發", amount: 21250, percentage: 25, status: "in_progress" },
  { id: "m4", title: "後端開發", amount: 21250, percentage: 25, status: "pending" },
  { id: "m5", title: "測試", amount: 8500, percentage: 10, status: "pending" },
  { id: "m6", title: "部署上線", amount: 8500, percentage: 10, status: "pending" },
];

const statusConfig = {
  draft: { label: "草稿", color: "bg-gray-100 text-gray-700" },
  pending_signature: { label: "待簽署", color: "bg-amber-100 text-amber-700" },
  active: { label: "已生效", color: "bg-green-100 text-green-700" },
  completed: { label: "已完成", color: "bg-blue-100 text-blue-700" },
};

export default function RoomContract() {
  const { project } = useOutletContext<{ project: Project }>();
  const [signModalOpen, setSignModalOpen] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const paidAmount = mockMilestones
    .filter((m) => m.status === "paid")
    .reduce((sum, m) => sum + m.amount, 0);
  
  const pendingAmount = mockContract.total_amount - paidAmount;

  return (
    <div className="space-y-6">
      {/* Contract Status */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4" />
              合約狀態
            </CardTitle>
            <Badge className={statusConfig[mockContract.status].color}>
              {statusConfig[mockContract.status].label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Status Flow */}
          <div className="flex items-center justify-between mb-6">
            {["草稿", "待簽署", "已生效", "已完成"].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      index <= ["draft", "pending_signature", "active", "completed"].indexOf(mockContract.status)
                        ? "bg-primary-600 text-white"
                        : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    {index <= ["draft", "pending_signature", "active", "completed"].indexOf(mockContract.status) ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <span className="text-sm">{index + 1}</span>
                    )}
                  </div>
                  <span className="text-xs mt-1 text-gray-600">{step}</span>
                </div>
                {index < 3 && (
                  <div
                    className={`w-16 h-0.5 mx-2 ${
                      index < ["draft", "pending_signature", "active", "completed"].indexOf(mockContract.status)
                        ? "bg-primary-600"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Signature Status */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                {mockContract.client_signed ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <Clock className="w-5 h-5 text-gray-400" />
                )}
                <span className="font-medium">案主已簽署</span>
                <span className="text-gray-500">{mockContract.client_name}</span>
              </div>
              {mockContract.client_signed_at && (
                <span className="text-sm text-gray-500">
                  {format(new Date(mockContract.client_signed_at), "yyyy-MM-dd HH:mm")}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                {mockContract.freelancer_signed ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <Clock className="w-5 h-5 text-gray-400" />
                )}
                <span className="font-medium">
                  {mockContract.freelancer_signed ? "接案者已簽署" : "接案者待簽署"}
                </span>
                <span className="text-gray-500">{mockContract.freelancer_name}</span>
              </div>
              {mockContract.freelancer_signed_at ? (
                <span className="text-sm text-gray-500">
                  {format(new Date(mockContract.freelancer_signed_at), "yyyy-MM-dd HH:mm")}
                </span>
              ) : (
                <Button size="sm" onClick={() => setSignModalOpen(true)}>
                  <PenLine className="w-4 h-4 mr-1" />
                  簽署合約
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contract Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">合約內容</CardTitle>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-1" />
              下載 PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">合約編號</p>
              <p className="font-medium">{mockContract.id}</p>
            </div>
            <div>
              <p className="text-gray-500">專案名稱</p>
              <p className="font-medium">{project.title}</p>
            </div>
            <div>
              <p className="text-gray-500">甲方（案主）</p>
              <p className="font-medium">{mockContract.client_name}</p>
            </div>
            <div>
              <p className="text-gray-500">乙方（接案）</p>
              <p className="font-medium">{mockContract.freelancer_name}</p>
            </div>
            <div>
              <p className="text-gray-500">合約金額</p>
              <p className="font-medium text-primary-600">
                NT$ {mockContract.total_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-gray-500">專案工期</p>
              <p className="font-medium">
                {mockContract.start_date} ~ {mockContract.end_date}
              </p>
            </div>
          </div>

          <Separator />

          {/* Milestone Payment Plan */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">里程碑付款規劃</h4>
            <div className="space-y-2">
              {mockMilestones.map((m, index) => (
                <div key={m.id} className="flex items-center justify-between text-sm py-2">
                  <div className="flex items-center gap-2">
                    {m.status === "paid" ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                    )}
                    <span>M{index + 1} {m.title}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium">NT$ {m.amount.toLocaleString()}</span>
                    <span className="text-gray-500 ml-2">({m.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Escrow Status */}
      <EscrowCard
        totalAmount={mockContract.total_amount}
        paidAmount={paidAmount}
        pendingAmount={pendingAmount}
      />

      {/* Sign Contract Modal */}
      <Dialog open={signModalOpen} onOpenChange={setSignModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>簽署合約</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-gray-600">
              請詳細閱讀合約條款後，勾選同意並簽署。簽署後合約即刻生效，託管款項將依里程碑進度放款。
            </p>
            <div className="p-4 bg-gray-50 rounded-lg max-h-48 overflow-y-auto text-sm text-gray-600">
              <p className="font-medium text-gray-900 mb-2">合約條款摘要：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>乙方應按時完成各里程碑交付物</li>
                <li>甲方應在驗收通過後 3 個工作日內確認放款</li>
                <li>任何變更需雙方書面同意</li>
                <li>爭議依平台仲裁機制處理</li>
              </ul>
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="agree"
                checked={agreeTerms}
                onCheckedChange={(checked) => setAgreeTerms(checked === true)}
              />
              <Label htmlFor="agree" className="text-sm cursor-pointer">
                我已閱讀並同意合約條款
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignModalOpen(false)}>
              取消
            </Button>
            <Button disabled={!agreeTerms} onClick={() => setSignModalOpen(false)}>
              確認簽署
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
