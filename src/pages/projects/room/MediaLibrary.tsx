import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, Download, Loader2 } from "lucide-react";
import type { Project } from "@/types/projects";
import { filesApi, mediaApi, type ProjectMediaItem } from "@/api/files.api";

function formatFileSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function MediaLibrary() {
  const { project } = useOutletContext<{ project: Project }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [clientFiles, setClientFiles] = useState<ProjectMediaItem[]>([]);
  const [freelancerFiles, setFreelancerFiles] = useState<ProjectMediaItem[]>([]);

  const isClient = !!(profile?.id && project.client_id && profile.id === project.client_id);

  const clientName = project.client?.display_name || "業主";
  const freelancerName = project.freelancer?.display_name || "接案者";

  const fetchMedia = async () => {
    setIsLoading(true);
    try {
      const data = await mediaApi.listProjectMedia(project.id);
      setClientFiles(data.filter(f => f.uploaded_by === project.client_id));
      setFreelancerFiles(data.filter(f => f.uploaded_by !== project.client_id));
    } catch {
      toast({ title: "載入媒體庫失敗", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, [project.id]);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      await filesApi.uploadProjectFile(file, project.id);
      toast({ title: "上傳成功", description: file.name });
      fetchMedia();
    } catch {
      toast({ title: "上傳失敗，請重試", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDownload = async (file: ProjectMediaItem) => {
    try {
      const result = await filesApi.getDownloadUrl(file.id);
      const link = document.createElement("a");
      link.href = result.download_url;
      link.download = file.filename ?? file.original_filename ?? "download";
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    } catch {
      toast({ title: "下載失敗，請重試", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">媒體庫</h2>
          <p className="text-sm text-gray-500">
            當前身份：<span className="font-medium text-primary-600">{isClient ? "業主" : "接案者"}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          <Button onClick={handleUploadClick} disabled={isUploading} className="gap-2">
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            上傳素材
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" /> 載入中...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <FileSection
            title={`業主提供資源（${clientName}）`}
            files={clientFiles}
            onDownload={handleDownload}
            theme="blue"
          />
          <FileSection
            title={`接案者交付素材（${freelancerName}）`}
            files={freelancerFiles}
            onDownload={handleDownload}
            theme="purple"
          />
        </div>
      )}
    </div>
  );
}

function FileSection({ title, files, onDownload, theme }: {
  title: string;
  files: ProjectMediaItem[];
  onDownload: (file: ProjectMediaItem) => void;
  theme: "blue" | "purple";
}) {
  const border = theme === "blue" ? "border-blue-100 bg-blue-50/20" : "border-purple-100 bg-purple-50/20";
  const titleColor = theme === "blue" ? "text-blue-900" : "text-purple-900";
  const badge = theme === "blue" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700";

  return (
    <Card className={border}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={`text-lg font-medium ${titleColor}`}>{title}</CardTitle>
        <span className={`text-xs font-medium px-2 py-1 rounded ${badge}`}>
          共 {files.length} 個檔案
        </span>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {files.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8 italic">尚無檔案...</p>
          ) : (
            files.map((file) => (
              <div key={file.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-50 rounded">
                    <FileText className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.filename ?? file.original_filename ?? "未命名"}</p>
                    <p className="text-xs text-gray-500">
                      {file.created_at?.split("T")[0]} • {formatFileSize(file.file_size)}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => onDownload(file)}>
                  <Download className="w-4 h-4 text-gray-500 group-hover:text-primary-600" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
