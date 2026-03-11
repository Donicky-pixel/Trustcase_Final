// src/pages/projects/room/Milestones.tsx
<<<<<<< HEAD
import { useEffect, useRef, useState, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FileText, Download, Calendar, DollarSign, Upload, Loader2,
  Pencil, Trash2, Check, X, Plus, GripVertical, CheckCircle, AlertTriangle,
} from "lucide-react";
import type { Project, Milestone } from "@/types/projects";
import { milestoneStatusLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { filesApi, deliverablesApi, type UploadedFileResponse, type DeliverableItem } from "@/api/files.api";
import api from "@/lib/axios";
import { useProjectContract } from "@/hooks/useContracts";

// dnd-kit
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** 後端回傳的欄位名與前端 type 不同，做一層映射 */
function mapDbToMilestone(raw: any): Milestone {
  return {
    ...raw,
    order_index: raw.seq ?? raw.order_index ?? 0,
    percentage: raw.weight ?? raw.percentage ?? 0,
    deadline_at: raw.due_date ?? raw.deadline_at ?? null,
    estimated_days: raw.timeout_days ?? raw.estimated_days ?? null,
  };
}

// ── Sortable Card Wrapper ─────────────────────────────────
function SortableMilestoneCard({ id, disabled, children }: { id: string; disabled: boolean; children: (handleProps: any) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: "relative" as const,
    zIndex: isDragging ? 50 : undefined,
  };
  return (
    <div ref={setNodeRef} style={style}>
      {children({ ...attributes, ...listeners })}
    </div>
  );
}

export default function RoomMilestones() {
  const { project, milestones: rawMilestones, refreshMilestones } = useOutletContext<{ project: Project; milestones: any[]; refreshMilestones: () => void }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const { contract } = useProjectContract(project?.id);
  const contractActive = contract?.status === "active";

  const [localMilestones, setLocalMilestones] = useState<Milestone[]>([]);

  useEffect(() => {
    setLocalMilestones((rawMilestones || []).map(mapDbToMilestone));
  }, [rawMilestones]);

  const [uploadingMilestoneId, setUploadingMilestoneId] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, UploadedFileResponse[]>>({});
  const [dbDeliverables, setDbDeliverables] = useState<Record<string, DeliverableItem[]>>({});
  const [attachmentHashes, setAttachmentHashes] = useState<Record<string, string>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", amount: "", due_date: "" });
  const [saving, setSaving] = useState(false);
  const [funding, setFunding] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const isClient = profile?.id === project.client_id;
  const isFreelancer = !isClient;
  const isProjectClosed = project.status === "completed" || project.status === "cancelled";
  const milestoneTotalAmount = localMilestones.reduce((sum, m) => sum + (m.amount ?? 0), 0);

  // dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    localMilestones.forEach((m) => {
      deliverablesApi.listByMilestone(m.id)
        .then((data) => {
          setDbDeliverables((prev) => ({ ...prev, [m.id]: data }));
          data.forEach((d) => {
            if (d.attachment_id) {
              filesApi.getFile(d.attachment_id)
                .then((f) => setAttachmentHashes((prev) => ({ ...prev, [d.id]: f.sha256 })))
                .catch(() => {});
            }
          });
        })
        .catch(() => {});
    });
  }, [localMilestones]);

  // ── 拖曳排序 ──────────────────────────────────────────────
  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = localMilestones.findIndex((m) => m.id === active.id);
    const newIndex = localMilestones.findIndex((m) => m.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(localMilestones, oldIndex, newIndex).map((m, idx) => ({
      ...m,
      order_index: idx + 1,
    }));
    setLocalMilestones(reordered);

    // 批次更新 seq 到後端
    for (const m of reordered) {
      try {
        await api.patch(`/milestones/${m.id}`, { seq: m.order_index });
      } catch {
        // 靜默處理，已在本地更新
      }
    }
    refreshMilestones();
  }, [localMilestones]);

  // ── 新增里程碑 ────────────────────────────────────────────
  const handleAdd = async () => {
    if (!contractActive) {
      toast({ title: "請先完成合約簽署", description: "雙方皆需簽署合約後才能建立里程碑", variant: "destructive" });
      return;
    }
    setAdding(true);
    try {
      const resp = await api.post(`/projects/${project.id}/milestones`, {
        title: "新里程碑",
        description: "",
        amount: 0,
      });
      const created = mapDbToMilestone(resp.data);
      setLocalMilestones((prev) => [...prev, created]);
      toast({ title: "已新增里程碑" });
      refreshMilestones();
      // 自動進入編輯模式
      setEditingId(created.id);
      setEditForm({ title: created.title, amount: "0", due_date: "" });
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "新增失敗";
      toast({ title: typeof detail === "string" ? detail : "新增失敗", variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  // ── 編輯操作 ──────────────────────────────────────────────
  const startEdit = (m: Milestone) => {
    setEditingId(m.id);
    setEditForm({
      title: m.title,
      amount: String(m.amount ?? 0),
      due_date: m.deadline_at ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (milestoneId: string) => {
    if (!editForm.title.trim()) {
      toast({ title: "標題不可為空", variant: "destructive" });
      return;
    }

    const newAmount = Number(editForm.amount) || 0;
    const budgetMax = project.total_amount || project.budget_max || 0;

    // 驗證：所有里程碑總額不可超過專案預算
    if (budgetMax > 0) {
      const otherTotal = localMilestones
        .filter((m) => m.id !== milestoneId)
        .reduce((sum, m) => sum + (m.amount ?? 0), 0);
      if (otherTotal + newAmount > budgetMax) {
        toast({
          title: `總額超出專案總金額上限 NT$ ${budgetMax.toLocaleString()}`,
          description: `其他里程碑合計 NT$ ${otherTotal.toLocaleString()}，本階段最多可設定 NT$ ${(budgetMax - otherTotal).toLocaleString()}`,
          variant: "destructive",
        });
        return;
      }
    }

    // 驗證：截止日期順序（前一個不可晚於本階段，本階段不可晚於下一個）
    if (editForm.due_date) {
      const sorted = [...localMilestones].sort((a, b) => a.order_index - b.order_index);
      const idx = sorted.findIndex((m) => m.id === milestoneId);
      const prevMs = idx > 0 ? sorted[idx - 1] : null;
      const nextMs = idx < sorted.length - 1 ? sorted[idx + 1] : null;

      if (prevMs?.deadline_at && editForm.due_date < prevMs.deadline_at) {
        toast({
          title: `截止日期不可早於 M${prevMs.order_index}（${prevMs.deadline_at}）`,
          variant: "destructive",
        });
        return;
      }
      if (nextMs?.deadline_at && editForm.due_date > nextMs.deadline_at) {
        toast({
          title: `截止日期不可晚於 M${nextMs.order_index}（${nextMs.deadline_at}）`,
          variant: "destructive",
        });
        return;
      }
    }

    setSaving(true);
    try {
      const payload: Record<string, any> = {
        title: editForm.title.trim(),
        amount: newAmount,
      };
      if (editForm.due_date) payload.due_date = editForm.due_date;

      const resp = await api.patch(`/milestones/${milestoneId}`, payload);
      const updated = mapDbToMilestone(resp.data);
      setLocalMilestones((prev) => prev.map((m) => (m.id === milestoneId ? updated : m)));
      setEditingId(null);
      toast({ title: "里程碑已更新" });
      refreshMilestones();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "更新失敗";
      toast({ title: typeof detail === "string" ? detail : "更新失敗", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const deleteMilestone = async (milestoneId: string) => {
    try {
      await api.delete(`/milestones/${milestoneId}`);
      setLocalMilestones((prev) =>
        prev
          .filter((m) => m.id !== milestoneId)
          .map((m, idx) => ({ ...m, order_index: idx + 1 }))
      );
      toast({ title: "里程碑已刪除" });
      refreshMilestones();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "刪除失敗";
      toast({ title: typeof detail === "string" ? detail : "刪除失敗", variant: "destructive" });
    }
  };

  // ── 入金操作 ──────────────────────────────────────────────
  const handleFund = async (milestoneId: string) => {
    setFunding(milestoneId);
    try {
      const resp = await api.post(`/milestones/${milestoneId}/fund`);
      if (resp.data?.form_data) {
        // 真實藍新：用 form POST 跳轉付款頁
        const form = document.createElement("form");
        form.method = "POST";
        form.action = resp.data.checkout_url;
        for (const [key, value] of Object.entries(resp.data.form_data)) {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(value);
          form.appendChild(input);
        }
        document.body.appendChild(form);
        form.submit();
      } else {
        // Mock 模式：後端已直接更新為 funded
        toast({ title: "託管資金已存入" });
        refreshMilestones();
      }
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "入金失敗";
      toast({ title: typeof detail === "string" ? detail : "入金失敗", variant: "destructive" });
    } finally {
      setFunding(null);
    }
  };

  // ── 檔案操作 ──────────────────────────────────────────────
=======
import { useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Download, Calendar, DollarSign } from "lucide-react";
import type { Project, Milestone } from "@/types/projects";
import { milestoneStatusLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";

export default function RoomMilestones() {
  const { milestones } = useOutletContext<{ milestones: Milestone[] }>();
  const { toast } = useToast();

>>>>>>> origin/trustcase_dev_v2
  const handleDownload = (file: { name: string; url: string }) => {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

<<<<<<< HEAD
  const handleVerifiedDownload = async (file: DeliverableItem) => {
    try {
      const result = await deliverablesApi.verify(file.id);
      if (!result.valid) {
        toast({ title: "檔案驗證有誤，下載失敗", variant: "destructive" });
        return;
      }
    } catch {
      toast({ title: "檔案驗證有誤，下載失敗", variant: "destructive" });
      return;
    }
    const fresh = await deliverablesApi.getById(file.id).catch(() => file);
    const link = document.createElement("a");
    link.href = fresh.url;
    link.download = fresh.filename ?? "download";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = (files: DeliverableItem[], title: string) => {
    toast({ title: "開始批次下載", description: `正在下載 ${title} 的 ${files.length} 個檔案` });
    files.forEach((file, index) => {
      setTimeout(() => handleVerifiedDownload(file), index * 300);
    });
  };

  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const handleUpload = async (milestoneId: string, file: File) => {
    setUploadingMilestoneId(milestoneId);
    try {
      const uploadResult = await filesApi.uploadFile(file, milestoneId);
      setUploadedFiles((prev) => ({
        ...prev,
        [milestoneId]: [...(prev[milestoneId] || []), uploadResult],
      }));
      toast({ title: "檔案已上傳", description: `${uploadResult.file_name || (uploadResult as any).filename}（尚未提交）` });
    } catch {
      toast({ title: "上傳失敗，請重試", variant: "destructive" });
    } finally {
      setUploadingMilestoneId(null);
    }
  };

  const handleRemoveStagedFile = (milestoneId: string, fileId: string) => {
    setUploadedFiles((prev) => ({
      ...prev,
      [milestoneId]: (prev[milestoneId] || []).filter((f) => f.id !== fileId),
    }));
  };

  const handleSubmitDeliverables = async (milestoneId: string) => {
    const staged = uploadedFiles[milestoneId] || [];
    if (staged.length === 0) {
      toast({ title: "請先上傳檔案", variant: "destructive" });
      return;
    }
    setSubmittingId(milestoneId);
    try {
      for (const file of staged) {
        await deliverablesApi.submit(milestoneId, file);
      }
      toast({ title: "交付物已提交", description: `已提交 ${staged.length} 個檔案` });
      setUploadedFiles((prev) => ({ ...prev, [milestoneId]: [] }));
      deliverablesApi.listByMilestone(milestoneId)
        .then((data) => setDbDeliverables((prev) => ({ ...prev, [milestoneId]: data })))
        .catch(() => {});
      refreshMilestones();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "提交失敗";
      toast({ title: typeof detail === "string" ? detail : "提交失敗", variant: "destructive" });
    } finally {
      setSubmittingId(null);
    }
  };

  const triggerFileInput = (milestoneId: string) => {
    fileInputRefs.current[milestoneId]?.click();
  };

  // ── 驗收操作 ──────────────────────────────────────────────
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [revisionId, setRevisionId] = useState<string | null>(null);

  const handleApprove = async (milestoneId: string) => {
    setApprovingId(milestoneId);
    try {
      await api.post(`/milestones/${milestoneId}/approve`);
      toast({ title: "驗收通過", description: "里程碑已通過驗收" });
      refreshMilestones();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "驗收失敗";
      toast({ title: typeof detail === "string" ? detail : "驗收失敗", variant: "destructive" });
    } finally {
      setApprovingId(null);
    }
  };

  const [releasingId, setReleasingId] = useState<string | null>(null);

  const handleRelease = async (milestoneId: string) => {
    setReleasingId(milestoneId);
    try {
      await api.post(`/milestones/${milestoneId}/release`);
      toast({ title: "撥款成功", description: "款項已撥付給接案者" });
      refreshMilestones();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "撥款失敗";
      toast({ title: typeof detail === "string" ? detail : "撥款失敗", variant: "destructive" });
    } finally {
      setReleasingId(null);
    }
  };

  const handleRequestRevision = async (milestoneId: string) => {
    setRevisionId(milestoneId);
    try {
      await api.post(`/milestones/${milestoneId}/revision`, { reason: "需要修改" });
      toast({ title: "已要求修改", description: "已通知接案者修改交付物" });
      refreshMilestones();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error?.message || "操作失敗";
      toast({ title: typeof detail === "string" ? detail : "操作失敗", variant: "destructive" });
    } finally {
      setRevisionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">里程碑進度</h2>
        {isClient && !isProjectClosed && (
          <div className="flex items-center gap-2">
            {!contractActive && (
              <span className="text-xs text-amber-600">需雙方完成合約簽署</span>
            )}
            <Button variant="outline" size="sm" onClick={handleAdd} disabled={adding || !contractActive}>
              {adding ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />}
              新增里程碑
            </Button>
          </div>
        )}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={localMilestones.map((m) => m.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {localMilestones.map((m, idx) => {
              const newFiles = uploadedFiles[m.id] || [];
              const allDeliverables = dbDeliverables[m.id] || [];
              const isUploading = uploadingMilestoneId === m.id;
              const isEditing = editingId === m.id;
              const isPending = m.status === "pending";

              // 累積進度條：計算本里程碑在總額中的起始與結束位置
              const cumStart = milestoneTotalAmount > 0
                ? localMilestones.slice(0, idx).reduce((s, prev) => s + (prev.amount ?? 0), 0) / milestoneTotalAmount * 100
                : 0;
              const cumEnd = milestoneTotalAmount > 0
                ? cumStart + (m.amount ?? 0) / milestoneTotalAmount * 100
                : 0;

              return (
                <SortableMilestoneCard key={m.id} id={m.id} disabled={!isPending || !isClient || isProjectClosed}>
                  {(dragHandleProps: any) => (
                    <Card className="overflow-hidden border-gray-200 shadow-sm">
                      <CardHeader className="bg-white pb-3 flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                          {isClient && isPending && !isProjectClosed && (
                            <button
                              className="cursor-grab active:cursor-grabbing p-1 text-gray-300 hover:text-gray-500 touch-none"
                              {...dragHandleProps}
                            >
                              <GripVertical className="w-5 h-5" />
                            </button>
                          )}
                          <span className="font-bold text-lg text-gray-800">M{m.order_index}: {m.title}</span>
                          <Badge variant="secondary" className={m.status === 'paid' ? 'bg-green-100 text-green-700 border-none' : ''}>
                            {milestoneStatusLabels[m.status] || m.status}
                          </Badge>
                        </div>
                        {isClient && isPending && !isProjectClosed && (
                          <div className="flex items-center gap-1">
                            {!isEditing && (
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-600" onClick={() => startEdit(m)}>
                                <Pencil className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost" size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-red-600"
                              onClick={() => deleteMilestone(m.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </CardHeader>

                      <CardContent className="space-y-6">
                        {isClient && isEditing ? (
                          <div className="space-y-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                            <div className="space-y-2">
                              <Label className="text-sm font-bold text-gray-700">標題</Label>
                              <Input
                                value={editForm.title}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label className="text-sm font-bold text-gray-700">託管金額 (NT$)</Label>
                                <Input
                                  type="number"
                                  value={editForm.amount}
                                  onChange={(e) => setEditForm((prev) => ({ ...prev, amount: e.target.value }))}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-sm font-bold text-gray-700">截止日期</Label>
                                <Input
                                  type="date"
                                  value={editForm.due_date}
                                  onChange={(e) => setEditForm((prev) => ({ ...prev, due_date: e.target.value }))}
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="sm" onClick={cancelEdit} disabled={saving}>
                                <X className="w-4 h-4 mr-1" /> 取消
                              </Button>
                              <Button size="sm" onClick={() => saveEdit(m.id)} disabled={saving}>
                                {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                                儲存
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-white rounded-lg text-blue-600 shadow-sm"><DollarSign className="w-4 h-4" /></div>
                              <div>
                                <p className="text-[10px] text-gray-400 font-bold uppercase">託管金額</p>
                                <p className="font-bold text-gray-900">NT$ {m.amount?.toLocaleString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-white rounded-lg text-orange-600 shadow-sm"><Calendar className="w-4 h-4" /></div>
                              <div>
                                <p className="text-[10px] text-gray-400 font-bold uppercase">截止日期</p>
                                <p className="font-bold text-gray-900">{m.deadline_at || "未設定"}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {isClient && isPending && !isProjectClosed && m.amount > 0 && m.deadline_at && (
                          <Button
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
                            onClick={() => handleFund(m.id)}
                            disabled={funding === m.id}
                          >
                            {funding === m.id
                              ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />處理中...</>
                              : <>立即存入託管資金（NT$ {m.amount.toLocaleString()}）</>
                            }
                          </Button>
                        )}

                        {!isPending && <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                              <FileText className="w-4 h-4 text-blue-500" /> 交付物區塊
                            </div>
                            <div className="flex items-center gap-2">
                              {allDeliverables.length > 1 && (
                                <Button
                                  variant="outline" size="sm"
                                  className="h-7 text-xs gap-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                                  onClick={() => handleDownloadAll(allDeliverables, m.title)}
                                >
                                  <Download className="w-3 h-3" /> 全部下載 ({allDeliverables.length})
                                </Button>
                              )}
                              {isFreelancer && !isProjectClosed && (
                                <>
                                  <input
                                    type="file"
                                    className="hidden"
                                    ref={(el) => { fileInputRefs.current[m.id] = el; }}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) handleUpload(m.id, file);
                                      e.target.value = "";
                                    }}
                                  />
                                  <Button
                                    variant="outline" size="sm"
                                    className="h-7 text-xs gap-1 border-gray-200 text-gray-600 hover:bg-gray-50"
                                    disabled={isUploading}
                                    onClick={() => triggerFileInput(m.id)}
                                  >
                                    {isUploading
                                      ? <><Loader2 className="w-3 h-3 animate-spin" /> 上傳中...</>
                                      : <><Upload className="w-3 h-3" /> 上傳檔案</>
                                    }
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          {allDeliverables.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2">
                              {allDeliverables.map((file) => (
                                <div key={file.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl bg-white group hover:border-blue-300 transition-all">
                                  <div className="flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-gray-400 group-hover:text-blue-500" />
                                    <div>
                                      <p className="text-sm font-bold text-gray-700">{file.filename ?? "未命名"}</p>
                                      <p className="text-[10px] text-gray-400 font-mono">
                                        {file.file_size ? formatFileSize(file.file_size) : ""}
                                        {attachmentHashes[file.id] ? ` · SHA256: ${attachmentHashes[file.id].slice(0, 16)}...` : ""}
                                      </p>
                                    </div>
                                  </div>
                                  <Button variant="ghost" size="icon" onClick={() => handleVerifiedDownload(file)} className="h-8 w-8 text-gray-400 hover:text-blue-600">
                                    <Download className="w-4 h-4" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          ) : newFiles.length === 0 ? (
                            <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/50 text-gray-400 text-xs">目前尚未交付檔案</div>
                          ) : null}

                          {newFiles.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-amber-600">待提交檔案（尚未正式提交）</p>
                              <div className="grid grid-cols-1 gap-2">
                                {newFiles.map((f) => (
                                  <div key={f.id} className="flex items-center justify-between p-3 border border-amber-200 rounded-xl bg-amber-50/50">
                                    <div className="flex items-center gap-3">
                                      <FileText className="w-5 h-5 text-amber-500" />
                                      <div>
                                        <p className="text-sm font-bold text-gray-700">{f.file_name || (f as any).filename}</p>
                                        <p className="text-[10px] text-gray-400 font-mono">
                                          {formatFileSize(f.file_size)} · SHA256: {f.sha256.slice(0, 16)}...
                                        </p>
                                      </div>
                                    </div>
                                    <Button
                                      variant="ghost" size="icon"
                                      className="h-8 w-8 text-gray-400 hover:text-red-500"
                                      onClick={() => handleRemoveStagedFile(m.id, f.id)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                              <Button
                                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                                onClick={() => handleSubmitDeliverables(m.id)}
                                disabled={submittingId === m.id}
                              >
                                {submittingId === m.id
                                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />提交中...</>
                                  : <><CheckCircle className="w-4 h-4 mr-2" />正式提交交付物（{newFiles.length} 個檔案）</>
                                }
                              </Button>
                            </div>
                          )}
                        </div>}

                        {/* 業主驗收按鈕 */}
                        {isClient && m.status === "submitted" && !isProjectClosed && (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={() => handleRequestRevision(m.id)}
                              disabled={revisionId === m.id}
                            >
                              {revisionId === m.id
                                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />處理中...</>
                                : <><AlertTriangle className="w-4 h-4 mr-2" />要求修改</>
                              }
                            </Button>
                            <Button
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold"
                              onClick={() => handleApprove(m.id)}
                              disabled={approvingId === m.id}
                            >
                              {approvingId === m.id
                                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />處理中...</>
                                : <><CheckCircle className="w-4 h-4 mr-2" />通過驗收</>
                              }
                            </Button>
                          </div>
                        )}

                        {/* 業主手動撥款按鈕（已驗收未放款） */}
                        {isClient && m.status === "accepted" && !isProjectClosed && (
                          <Button
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                            onClick={() => handleRelease(m.id)}
                            disabled={releasingId === m.id}
                          >
                            {releasingId === m.id
                              ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />處理中...</>
                              : <><DollarSign className="w-4 h-4 mr-2" />撥款給接案者（NT$ {m.amount?.toLocaleString()}）</>
                            }
                          </Button>
                        )}

                        {/* 接案者等待驗收提示 */}
                        {isFreelancer && m.status === "submitted" && (
                          <div className="text-center py-2 text-sm text-gray-500">
                            等待案主驗收中...
                          </div>
                        )}

                        {/* 接案者修改提示 + 重新提交 */}
                        {isFreelancer && m.status === "revision_requested" && (
                          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                            <span className="text-sm text-amber-700">案主要求修改，請重新上傳交付物</span>
                          </div>
                        )}

                        <div className="relative h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="absolute top-0 h-full rounded-full bg-primary transition-all"
                            style={{ left: `${cumStart}%`, width: `${cumEnd - cumStart}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-gray-400 text-right mt-1">
                          佔比 {Math.round(cumEnd - cumStart)}%（累積 {Math.round(cumEnd)}%）
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </SortableMilestoneCard>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
=======
  const handleDownloadAll = (files: any[], title: string) => {
    toast({ title: "開始批次下載", description: `正在下載 ${title} 的 ${files.length} 個檔案` });
    files.forEach((file, index) => {
      setTimeout(() => handleDownload(file), index * 300);
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">里程碑進度</h2>
      <div className="space-y-4">
        {milestones.map((m) => (
          <Card key={m.id} className="overflow-hidden border-gray-200 shadow-sm">
            <CardHeader className="bg-white pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-gray-800">M{m.order_index}: {m.title}</span>
                <Badge variant="secondary" className={m.status === 'paid' ? 'bg-green-100 text-green-700 border-none' : ''}>
                  {milestoneStatusLabels[m.status]}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg text-blue-600 shadow-sm"><DollarSign className="w-4 h-4" /></div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">託管金額</p>
                    <p className="font-bold text-gray-900">NT$ {m.amount?.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg text-orange-600 shadow-sm"><Calendar className="w-4 h-4" /></div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">截止日期</p>
                    <p className="font-bold text-gray-900">{m.deadline_at || "未設定"}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                    <FileText className="w-4 h-4 text-blue-500" /> 交付物區塊
                  </div>
                  {m.deliverables && m.deliverables.length > 1 && (
                    <Button 
                      variant="outline" size="sm" 
                      className="h-7 text-xs gap-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                      onClick={() => handleDownloadAll(m.deliverables!, m.title)}
                    >
                      <Download className="w-3 h-3" /> 全部下載 ({m.deliverables.length})
                    </Button>
                  )}
                </div>
                
                {m.deliverables && m.deliverables.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2">
                    {m.deliverables.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl bg-white group hover:border-blue-300 transition-all">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-gray-400 group-hover:text-blue-500" />
                          <div>
                            <p className="text-sm font-bold text-gray-700">{file.name}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{file.size}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDownload(file)} className="h-8 w-8 text-gray-400 hover:text-blue-600">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/50 text-gray-400 text-xs">目前尚未交付檔案</div>
                )}
              </div>

              <Progress value={m.percentage} className="h-1.5 bg-gray-100" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
>>>>>>> origin/trustcase_dev_v2
