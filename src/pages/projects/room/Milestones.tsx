// src/pages/projects/room/Milestones.tsx
import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Download, Calendar, DollarSign, Upload, Loader2 } from "lucide-react";
import type { Project, Milestone } from "@/types/projects";
import { milestoneStatusLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
import { filesApi, deliverablesApi, type UploadedFileResponse, type DeliverableItem } from "@/api/files.api";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RoomMilestones() {
  const { project, milestones } = useOutletContext<{ project: Project; milestones: Milestone[] }>();
  const { user } = useUser();
  const { toast } = useToast();

  const [uploadingMilestoneId, setUploadingMilestoneId] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, UploadedFileResponse[]>>({});
  const [dbDeliverables, setDbDeliverables] = useState<Record<string, DeliverableItem[]>>({});
  const [attachmentHashes, setAttachmentHashes] = useState<Record<string, string>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const isFreelancer = user?.id !== project.client_id;

  useEffect(() => {
    milestones.forEach((m) => {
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
  }, [milestones]);

  const handleDownload = (file: { name: string; url: string }) => {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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

  const handleUpload = async (milestoneId: string, file: File) => {
    setUploadingMilestoneId(milestoneId);
    try {
      // Step 1: 上傳檔案到 S3，拿 attachment_id
      const uploadResult = await filesApi.uploadFile(file, milestoneId);

      // Step 2: 提交交付物，建立 deliverable record + milestone → submitted
      await deliverablesApi.submit(milestoneId, uploadResult.id);

      // 維持綠色預覽
      setUploadedFiles((prev) => ({
        ...prev,
        [milestoneId]: [...(prev[milestoneId] || []), uploadResult],
      }));
      toast({ title: "檔案上傳成功", description: uploadResult.file_name });

      // 刷新 deliverables 清單（DB 最新資料）
      deliverablesApi.listByMilestone(milestoneId)
        .then((data) => setDbDeliverables((prev) => ({ ...prev, [milestoneId]: data })))
        .catch(() => {});
    } catch {
      toast({ title: "上傳失敗，請重試", variant: "destructive" });
    } finally {
      setUploadingMilestoneId(null);
    }
  };

  const triggerFileInput = (milestoneId: string) => {
    fileInputRefs.current[milestoneId]?.click();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">里程碑進度</h2>
      <div className="space-y-4">
        {milestones.map((m) => {
          const newFiles = uploadedFiles[m.id] || [];
          const allDeliverables = dbDeliverables[m.id] || [];
          const isUploading = uploadingMilestoneId === m.id;

          return (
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
                      {isFreelancer && (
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
                    <div className="grid grid-cols-1 gap-2">
                      {newFiles.map((f) => (
                        <div key={f.id} className="flex items-center justify-between p-3 border border-green-100 rounded-xl bg-green-50/50">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-green-500" />
                            <div>
                              <p className="text-sm font-bold text-gray-700">{f.file_name}</p>
                              <p className="text-[10px] text-gray-400 font-mono">
                                {formatFileSize(f.file_size)} · SHA256: {f.sha256.slice(0, 16)}...
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-blue-600"
                            onClick={() => handleDownload({ name: f.file_name, url: f.file_url })}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Progress value={m.percentage} className="h-1.5 bg-gray-100" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
