// src/pages/projects/room/Milestones.tsx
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

  const handleDownload = (file: { name: string; url: string }) => {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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