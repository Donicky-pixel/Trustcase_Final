import { useState } from "react";
import { useOutletContext, Link, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  draft: { label: "草稿", color: "bg-gray-100 text-gray-700" },
  pending_signature: { label: "待簽署", color: "bg-amber-100 text-amber-700" },
  active: { label: "已生效", color: "bg-green-100 text-green-700" },
  completed: { label: "已完成", color: "bg-blue-100 text-blue-700" },
  void: { label: "已作廢", color: "bg-red-100 text-red-700" },
};

const statusSteps = ["draft", "pending_signature", "active", "completed"];
const statusLabels = ["草稿", "待簽署", "已生效", "已完成"];

export default function RoomContract() {
  const { project } = useOutletContext<{ project: Project }>();
  const { id: projectId } = useParams<{ id: string }>();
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
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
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
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <span className="text-sm">{index + 1}</span>
                    )}
                  </div>
                  <span className="text-xs mt-1 text-gray-600">{step}</span>
                </div>
                {index < 3 && (
                  <div className={`w-16 h-0.5 mx-2 ${
                    index < currentStepIndex ? "bg-primary-600" : "bg-gray-200"
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* 簽署狀態 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                {contract.status === "active" ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : hasSigned ? (
                  <Clock className="w-5 h-5 text-amber-500" />
                ) : (
                  <Clock className="w-5 h-5 text-gray-400" />
                )}
                <span className="font-medium">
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
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 合約內容 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">合約內容</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">合約編號</p>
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
              </p>
            </div>
          </div>

          <Separator />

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

      {/* 合約生效後的下一步提示 */}
      {contract?.status === "active" && (
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-green-800">合約已生效！</p>
                <p className="text-sm text-green-600 mt-1">下一步：前往里程碑頁面，為第一個里程碑進行入金託管。</p>
              </div>
              <Button asChild className="bg-green-600 hover:bg-green-700">
                <Link to={`/projects/${projectId}/room/milestones`}>前往里程碑</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 簽署 Modal */}
      <Dialog open={signModalOpen} onOpenChange={setSignModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>簽署合約</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-gray-600">
              請詳細閱讀合約條款後，勾選同意並簽署。簽署後合約將依雙方簽署進度生效。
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
              <Checkbox id="agree" checked={agreeTerms} onCheckedChange={(c) => setAgreeTerms(c === true)} />
              <Label htmlFor="agree" className="text-sm cursor-pointer">我已閱讀並同意合約條款</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignModalOpen(false)}>取消</Button>
            <Button disabled={!agreeTerms || loading} onClick={handleSign}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              確認簽署
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
