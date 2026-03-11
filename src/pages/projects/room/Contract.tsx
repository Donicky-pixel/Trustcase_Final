import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
<<<<<<< HEAD
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText, CheckCircle, Clock, PenLine, Loader2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { Project } from "@/types/projects";
import { useProjectContract } from "@/hooks/useContracts";

const statusConfig: Record<string, { label: string; color: string }> = {
=======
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
>>>>>>> origin/trustcase_dev_v2
  draft: { label: "草稿", color: "bg-gray-100 text-gray-700" },
  pending_signature: { label: "待簽署", color: "bg-amber-100 text-amber-700" },
  active: { label: "已生效", color: "bg-green-100 text-green-700" },
  completed: { label: "已完成", color: "bg-blue-100 text-blue-700" },
<<<<<<< HEAD
  void: { label: "已作廢", color: "bg-red-100 text-red-700" },
};

const statusSteps = ["draft", "pending_signature", "active", "completed"];
const statusLabels = ["草稿", "待簽署", "已生效", "已完成"];

export default function RoomContract() {
  const { project } = useOutletContext<{ project: Project }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const {
    contract, generate, sign, loading, error,
  } = useProjectContract(project?.id);

  const isClient = profile?.id === project?.client_id;
  const hasSigned = contract
    ? (isClient ? contract.signed_by_client : contract.signed_by_freelancer)
    : false;

  const [signModalOpen, setSignModalOpen] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // ── 生成合約 ──────────────────────────────────────────────
  const handleGenerate = async () => {
    try {
      await generate();
      toast({ title: "合約已生成" });
    } catch {
      toast({ title: "合約生成失敗", description: error || "", variant: "destructive" });
    }
  };

  // ── 簽署合約 ──────────────────────────────────────────────
  const handleSign = async () => {
    try {
      await sign();
      setSignModalOpen(false);
      setAgreeTerms(false);
      toast({ title: "合約已簽署" });
    } catch {
      toast({ title: "簽署失敗", description: error || "", variant: "destructive" });
    }
  };

  const currentStepIndex = contract
    ? statusSteps.indexOf(contract.status)
    : -1;

  // ── 還沒有合約 → 顯示生成按鈕 ────────────────────────────
  if (!contract && !loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
            <FileText className="w-12 h-12 text-gray-300" />
            <p className="text-gray-500">此專案尚未建立合約</p>
            <Button onClick={handleGenerate} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              建立合約
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading && !contract) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  if (!contract) return null;

  const cfg = statusConfig[contract.status] || statusConfig.draft;

  return (
    <div className="space-y-6">
      {/* 合約狀態 */}
=======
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
>>>>>>> origin/trustcase_dev_v2
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
<<<<<<< HEAD
              <FileText className="w-4 h-4" /> 合約狀態
            </CardTitle>
            <Badge className={cfg.color}>{cfg.label}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* 狀態進度條 */}
          <div className="flex items-center justify-between mb-6">
            {statusLabels.map((step, index) => (
              <div key={step} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    index <= currentStepIndex ? "bg-primary-600 text-white" : "bg-gray-200 text-gray-400"
                  }`}>
                    {index <= currentStepIndex ? (
=======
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
>>>>>>> origin/trustcase_dev_v2
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <span className="text-sm">{index + 1}</span>
                    )}
                  </div>
                  <span className="text-xs mt-1 text-gray-600">{step}</span>
                </div>
                {index < 3 && (
<<<<<<< HEAD
                  <div className={`w-16 h-0.5 mx-2 ${
                    index < currentStepIndex ? "bg-primary-600" : "bg-gray-200"
                  }`} />
=======
                  <div
                    className={`w-16 h-0.5 mx-2 ${
                      index < ["draft", "pending_signature", "active", "completed"].indexOf(mockContract.status)
                        ? "bg-primary-600"
                        : "bg-gray-200"
                    }`}
                  />
>>>>>>> origin/trustcase_dev_v2
                )}
              </div>
            ))}
          </div>

<<<<<<< HEAD
          {/* 簽署狀態 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                {contract.status === "active" ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : hasSigned ? (
                  <Clock className="w-5 h-5 text-amber-500" />
=======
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
>>>>>>> origin/trustcase_dev_v2
                ) : (
                  <Clock className="w-5 h-5 text-gray-400" />
                )}
                <span className="font-medium">
<<<<<<< HEAD
                  {contract.status === "active"
                    ? "雙方已簽署"
                    : hasSigned
                      ? "等待對方簽署中"
                      : "等待簽署中"}
                </span>
              </div>
              {(contract.status === "draft" || contract.status === "pending_signature") && !hasSigned ? (
                <Button size="sm" onClick={() => setSignModalOpen(true)} disabled={loading}>
                  <PenLine className="w-4 h-4 mr-1" /> 簽署合約
                </Button>
              ) : null}
=======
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
>>>>>>> origin/trustcase_dev_v2
            </div>
          </div>
        </CardContent>
      </Card>

<<<<<<< HEAD
      {/* 合約內容 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">合約內容</CardTitle>
=======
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
>>>>>>> origin/trustcase_dev_v2
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">合約編號</p>
<<<<<<< HEAD
              <p className="font-medium font-mono">{contract.id?.slice(0, 8)}...</p>
            </div>
            <div>
              <p className="text-gray-500">專案名稱</p>
              <p className="font-medium">{contract.title || project?.title}</p>
            </div>
            <div>
              <p className="text-gray-500">版本</p>
              <p className="font-medium">v{contract.version || 1}</p>
            </div>
            <div>
              <p className="text-gray-500">建立時間</p>
              <p className="font-medium">
                {contract.created_at ? new Date(contract.created_at).toLocaleDateString("zh-TW") : "-"}
=======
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
>>>>>>> origin/trustcase_dev_v2
              </p>
            </div>
          </div>

          <Separator />

<<<<<<< HEAD
          {/* 合約條款 (content_md) */}
          {contract.content_md && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">合約條款</h4>
              <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
                {contract.content_md}
              </div>
            </div>
          )}

          {/* Hash 防篡改 */}
          {contract.final_doc_hash && (
            <div className="p-3 bg-green-50 rounded-lg text-xs text-green-700 font-mono break-all">
              合約 Hash: {contract.final_doc_hash}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 簽署 Modal */}
=======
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
>>>>>>> origin/trustcase_dev_v2
      <Dialog open={signModalOpen} onOpenChange={setSignModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>簽署合約</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-gray-600">
<<<<<<< HEAD
              請詳細閱讀合約條款後，勾選同意並簽署。簽署後合約將依雙方簽署進度生效。
=======
              請詳細閱讀合約條款後，勾選同意並簽署。簽署後合約即刻生效，託管款項將依里程碑進度放款。
>>>>>>> origin/trustcase_dev_v2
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
<<<<<<< HEAD
              <Checkbox id="agree" checked={agreeTerms} onCheckedChange={(c) => setAgreeTerms(c === true)} />
              <Label htmlFor="agree" className="text-sm cursor-pointer">我已閱讀並同意合約條款</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignModalOpen(false)}>取消</Button>
            <Button disabled={!agreeTerms || loading} onClick={handleSign}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
=======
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
>>>>>>> origin/trustcase_dev_v2
              確認簽署
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
