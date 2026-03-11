<<<<<<< HEAD
import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
=======
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
>>>>>>> origin/trustcase_dev_v2
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
<<<<<<< HEAD
import {
  AlertTriangle,
  MessageSquare,
  FileText,
  Scale,
  Gavel,
=======
import { 
  AlertTriangle, 
  MessageSquare, 
  FileText, 
  Scale, 
  Gavel, 
>>>>>>> origin/trustcase_dev_v2
  CheckCircle,
  Clock,
  Upload
} from "lucide-react";
import type { Project } from "@/types/projects";
import { cn } from "@/lib/utils";
<<<<<<< HEAD
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";
=======
>>>>>>> origin/trustcase_dev_v2

interface Dispute {
  id: string;
  code: string;
  title: string;
  description: string;
  status: "open" | "evidence" | "mediation" | "arbitration" | "resolved";
  initiated_by: string;
  created_at: string;
  resolution?: string;
}

const mockDispute: Dispute | null = null; // No active dispute for demo

const disputeSteps = [
  { key: "open", label: "發起爭議", icon: AlertTriangle, description: "填寫爭議原因與訴求" },
  { key: "evidence", label: "舉證期", icon: FileText, description: "3 天內提交證據資料" },
  { key: "mediation", label: "調解期", icon: MessageSquare, description: "3 天平台調解員介入" },
  { key: "arbitration", label: "仲裁期", icon: Scale, description: "7 天專家審核裁決" },
  { key: "resolved", label: "裁決執行", icon: Gavel, description: "依裁決處理託管資金" },
];

export default function RoomDispute() {
  const { project } = useOutletContext<{ project: Project }>();
<<<<<<< HEAD
  const { getToken } = useClerkAuth();
  const { toast } = useToast();
  const [dispute, setDispute] = useState<Dispute | null>(mockDispute);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
=======
  const [dispute, setDispute] = useState<Dispute | null>(mockDispute);
  const [createModalOpen, setCreateModalOpen] = useState(false);
>>>>>>> origin/trustcase_dev_v2
  const [newDispute, setNewDispute] = useState({
    title: "",
    description: "",
    milestone_id: "",
    demand: "",
  });
<<<<<<< HEAD
  const [milestones, setMilestones] = useState<{ id: string; title: string }[]>([]);

  useEffect(() => {
    const fetchMilestones = async () => {
      if (!project?.id) return;
      try {
        const token = await getToken();
        const resp = await api.get(`/projects/${project.id}/milestones`, {
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        });
        setMilestones(
          (resp.data || []).map((m: any) => ({ id: m.id, title: m.title }))
        );
      } catch {
        // Fallback: no milestones loaded
      }
    };
    fetchMilestones();
  }, [project?.id]);

  const handleSubmitDispute = async () => {
    if (!newDispute.milestone_id || !newDispute.title.trim() || !newDispute.description.trim()) return;
    setIsSubmitting(true);
    try {
      const token = await getToken();
      const resp = await api.post(
        `/milestones/${newDispute.milestone_id}/dispute`,
        {
          type: newDispute.title,
          description: `${newDispute.description}\n\n訴求：${newDispute.demand}`,
          evidence_urls: [],
        },
        { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } }
      );
      setDispute({
        id: resp.data?.id || "new",
        code: resp.data?.code || `DSP-${Date.now()}`,
        title: newDispute.title,
        description: newDispute.description,
        status: "open",
        initiated_by: "me",
        created_at: new Date().toISOString(),
      });
      setCreateModalOpen(false);
      setNewDispute({ title: "", description: "", milestone_id: "", demand: "" });
      toast({ title: "爭議已發起", description: "將進入正式處理流程" });
    } catch (err: any) {
      console.error("Dispute creation failed:", err);
      toast({ title: "發起爭議失敗", description: err?.response?.data?.detail || "請稍後再試", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
=======
>>>>>>> origin/trustcase_dev_v2

  const currentStepIndex = dispute
    ? disputeSteps.findIndex((s) => s.key === dispute.status)
    : -1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">爭議處理</h2>
        <p className="text-sm text-gray-500">專案爭議調解與仲裁</p>
      </div>

      {!dispute ? (
        /* No Active Dispute */
        <Card>
          <CardContent className="py-12">
            <div className="text-center max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                目前狀態：無進行中爭議
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                專案進行順利，沒有任何爭議需要處理。
              </p>

              <Alert className="text-left mb-6">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>發起爭議前請注意</AlertTitle>
                <AlertDescription className="text-sm">
                  建議先透過訊息與對方溝通。爭議一旦發起，將進入正式處理流程，可能影響雙方評價。
                </AlertDescription>
              </Alert>

              <Button variant="outline" onClick={() => setCreateModalOpen(true)}>
                <AlertTriangle className="w-4 h-4 mr-2" />
                發起爭議
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Active Dispute */
        <>
          {/* Dispute Status Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-gray-500">{dispute.code}</span>
                  <CardTitle className="text-base">{dispute.title}</CardTitle>
                </div>
                <Badge className="bg-amber-100 text-amber-700">
                  {disputeSteps[currentStepIndex]?.label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-6">{dispute.description}</p>

              {/* Progress Steps */}
              <div className="flex items-start justify-between">
                {disputeSteps.map((step, index) => {
                  const StepIcon = step.icon;
                  const isComplete = index < currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  return (
                    <div key={step.key} className="flex-1 relative">
                      <div className="flex flex-col items-center">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            isComplete
                              ? "bg-green-600 text-white"
                              : isCurrent
                              ? "bg-primary-600 text-white"
                              : "bg-gray-100 text-gray-400"
                          )}
                        >
                          {isComplete ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <StepIcon className="w-5 h-5" />
                          )}
                        </div>
                        <p className="text-xs font-medium text-gray-900 mt-2">{step.label}</p>
                        <p className="text-[10px] text-gray-500 text-center mt-0.5">
                          {step.description}
                        </p>
                      </div>
                      {index < disputeSteps.length - 1 && (
                        <div
                          className={cn(
                            "absolute top-5 left-[60%] right-0 h-0.5",
                            index < currentStepIndex ? "bg-green-600" : "bg-gray-200"
                          )}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Evidence Upload (if in evidence phase) */}
          {dispute.status === "evidence" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  提交證據資料
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">
                  請在舉證期結束前（剩餘 2 天 14 小時）提交相關證據資料。
                </p>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                  <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    拖曳檔案至此處，或 <span className="text-primary-600 cursor-pointer">選擇檔案</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    支援格式：pdf, doc, png, jpg, mp4
                  </p>
                </div>
                <Textarea placeholder="補充說明..." rows={3} />
                <Button>提交證據</Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Dispute Process Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">爭議處理流程說明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {disputeSteps.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <div key={step.key} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-gray-600">{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 flex items-center gap-2">
                      <StepIcon className="w-4 h-4 text-gray-400" />
                      {step.label}
                    </p>
                    <p className="text-sm text-gray-500">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Create Dispute Modal */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              發起爭議
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                發起爭議後將進入正式處理流程，請確認已嘗試與對方溝通未果。
              </AlertDescription>
            </Alert>
            <div>
              <Label className="mb-2 block">爭議標題 *</Label>
              <Input
                placeholder="簡述爭議內容"
                value={newDispute.title}
                onChange={(e) => setNewDispute({ ...newDispute, title: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-2 block">相關里程碑</Label>
              <Select
                value={newDispute.milestone_id}
                onValueChange={(v) => setNewDispute({ ...newDispute, milestone_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="選擇相關里程碑" />
                </SelectTrigger>
                <SelectContent>
<<<<<<< HEAD
                  {milestones.map((m) => (
                    <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>
                  ))}
                  {milestones.length === 0 && (
                    <SelectItem value="" disabled>無可用里程碑</SelectItem>
                  )}
=======
                  <SelectItem value="m3">M3 前端開發</SelectItem>
                  <SelectItem value="m2">M2 UI設計</SelectItem>
                  <SelectItem value="general">整體專案</SelectItem>
>>>>>>> origin/trustcase_dev_v2
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block">爭議說明 *</Label>
              <Textarea
                placeholder="詳細說明爭議原因..."
                rows={4}
                value={newDispute.description}
                onChange={(e) => setNewDispute({ ...newDispute, description: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-2 block">您的訴求 *</Label>
              <Textarea
                placeholder="說明您希望如何解決此爭議..."
                rows={3}
                value={newDispute.demand}
                onChange={(e) => setNewDispute({ ...newDispute, demand: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="destructive"
<<<<<<< HEAD
              disabled={!newDispute.title.trim() || !newDispute.description.trim() || !newDispute.demand.trim() || !newDispute.milestone_id || isSubmitting}
              onClick={handleSubmitDispute}
=======
              disabled={!newDispute.title.trim() || !newDispute.description.trim() || !newDispute.demand.trim()}
              onClick={() => setCreateModalOpen(false)}
>>>>>>> origin/trustcase_dev_v2
            >
              確認發起爭議
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
