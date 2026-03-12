import { useState, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, Download, Loader2, Trash2 } from "lucide-react";
import type { Project } from "@/types/projects";

// 定義檔案資料格式
interface MediaFile {
  id: string;
  name: string;
  size: string;
  date: string;
  uploadedBy: "client" | "freelancer"; // 標記是誰上傳的
  url: string;
}

export default function MediaLibrary() {
  const { project } = useOutletContext<{ project: Project }>();
  const { user } = useUser();
  const { profile } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // 媒體檔案（未來串接 Supabase Storage）
  const [files, setFiles] = useState<MediaFile[]>([]);

  // --- 關鍵核心：用 Supabase UUID 判斷身分（不是 Clerk ID）---
  const isClient = !!(profile?.id && project.client_id && profile.id === project.client_id);
  const userRoleLabel = isClient ? "業主" : "接案者";

  // 處理上傳按鈕點擊
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // 處理檔案選取與上傳
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setIsUploading(true);

    try {
      // TODO: 串接 Supabase Storage 或後端 file API
      // const resp = await api.post('/files/upload', formData);
      
      await new Promise((resolve) => setTimeout(resolve, 500)); // 暫時保留短延遲做 UX

      const newFile: MediaFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: selectedFile.name,
        size: `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`,
        date: new Date().toISOString().split("T")[0],
        uploadedBy: isClient ? "client" : "freelancer", // 自動根據身分歸類
        url: URL.createObjectURL(selectedFile),
      };

      setFiles((prev) => [newFile, ...prev]);
      toast({ title: `上傳成功`, description: `檔案已加入 ${userRoleLabel} 區塊` });
    } catch (error) {
      toast({ title: "上傳失敗", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ""; // 清除 input
    }
  };

  // 處理下載
  const handleDownload = (file: MediaFile) => {
    // 模擬下載動作
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({ title: "開始下載", description: file.name });
  };

  // 分類檔案
  const clientFiles = files.filter(f => f.uploadedBy === "client");
  const freelancerFiles = files.filter(f => f.uploadedBy === "freelancer");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">媒體庫</h2>
          <p className="text-sm text-gray-500">當前身份：<span className="font-medium text-primary-600">{userRoleLabel}</span></p>
        </div>
        
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <Button onClick={handleUploadClick} disabled={isUploading} className="gap-2">
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            上傳檔案
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* 業主檔案區塊 */}
        <FileSection 
          title="業主提供資源 (TechCorp)" 
          files={clientFiles} 
          onDownload={handleDownload}
          theme="blue"
        />

        {/* 接案者檔案區塊 */}
        <FileSection 
          title="接案者交付素材 (王小明)" 
          files={freelancerFiles} 
          onDownload={handleDownload}
          theme="purple"
        />
      </div>
    </div>
  );
}

// 檔案區塊子組件
function FileSection({ title, files, onDownload, theme }: any) {
  const themeClasses = theme === "blue" 
    ? "border-blue-100 bg-blue-50/20 text-blue-900 bg-blue-100 text-blue-700"
    : "border-purple-100 bg-purple-50/20 text-purple-900 bg-purple-100 text-purple-700";

  const colorParts = themeClasses.split(" ");

  return (
    <Card className={colorParts[0] + " " + colorParts[1]}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={`text-lg font-medium ${colorParts[2]}`}>{title}</CardTitle>
        <span className={`text-xs font-medium px-2 py-1 rounded ${colorParts[3]} ${colorParts[4]}`}>
          共 {files.length} 個檔案
        </span>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {files.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8 italic">尚無檔案...</p>
          ) : (
            files.map((file: MediaFile) => (
              <div key={file.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-50 rounded">
                    <FileText className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">{file.date} • {file.size}</p>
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