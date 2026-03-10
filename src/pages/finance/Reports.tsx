import { useState } from "react";
import { FinanceLayout } from "@/components/finance/FinanceLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, FileText, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { ReportType, GeneratedReport } from "@/types/finance";
import { reportTypeLabels } from "@/types/finance";

// Mock data
const mockReports: GeneratedReport[] = [
  {
    id: "r1",
    user_id: "u1",
    report_type: "income_expense",
    report_name: "收支明細_2026-01",
    date_from: "2026-01-01",
    date_to: "2026-01-31",
    file_format: "pdf",
    file_url: null,
    created_at: "2026-01-28T10:00:00Z",
  },
  {
    id: "r2",
    user_id: "u1",
    report_type: "project_reconcile",
    report_name: "專案對帳_電商後台",
    date_from: "2026-01-01",
    date_to: "2026-01-31",
    file_format: "excel",
    file_url: null,
    created_at: "2026-01-15T14:00:00Z",
  },
  {
    id: "r3",
    user_id: "u1",
    report_type: "monthly_summary",
    report_name: "月結報表_2025-12",
    date_from: "2025-12-01",
    date_to: "2025-12-31",
    file_format: "pdf",
    file_url: null,
    created_at: "2026-01-01T09:00:00Z",
  },
];

const reportTypeDescriptions: Record<ReportType, string> = {
  income_expense: "詳細交易紀錄",
  project_reconcile: "依專案分類的收支",
  monthly_summary: "月度收支摘要",
  annual_income: "稅務用途",
  invoice_list: "開立的發票清單",
};

const formatBadgeColors: Record<string, string> = {
  pdf: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
  excel: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  csv: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
};

export default function FinanceReports() {
  const [reportType, setReportType] = useState<ReportType>("income_expense");
  const [dateFrom, setDateFrom] = useState("2026-01-01");
  const [dateTo, setDateTo] = useState("2026-01-31");
  const [fileFormat, setFileFormat] = useState<"pdf" | "excel" | "csv">("pdf");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsGenerating(false);
    toast.success("報表產生成功！");
  };

  return (
    <FinanceLayout title="報表中心">
      <div className="space-y-6">
        {/* Generate Report */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">產生報表</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Label>報表類型</Label>
              <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
                <SelectTrigger className="w-full md:w-80">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(reportTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>日期範圍</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-40"
                />
                <span className="text-sm text-muted-foreground">至</span>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-40"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>匯出格式</Label>
              <RadioGroup
                value={fileFormat}
                onValueChange={(v) => setFileFormat(v as "pdf" | "excel" | "csv")}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pdf" id="pdf" />
                  <Label htmlFor="pdf">PDF</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="excel" id="excel" />
                  <Label htmlFor="excel">Excel</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="csv" id="csv" />
                  <Label htmlFor="csv">CSV</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    產生中...
                  </>
                ) : (
                  "產生報表"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Report Types Description */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">可用報表類型</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {Object.entries(reportTypeLabels).map(([value, label]) => (
                <li key={value} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>
                    <span className="font-medium">{label}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      - {reportTypeDescriptions[value as ReportType]}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Historical Reports */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">歷史報表</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      日期
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      報表名稱
                    </th>
                    <th className="text-center py-3 px-2 font-medium text-muted-foreground">
                      格式
                    </th>
                    <th className="text-center py-3 px-2 font-medium text-muted-foreground">
                      下載
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mockReports.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
                      <td className="py-3 px-2">
                        {format(new Date(report.created_at), "MM-dd")}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          {report.report_name}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Badge
                          variant="secondary"
                          className={formatBadgeColors[report.file_format]}
                        >
                          {report.file_format.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {mockReports.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                尚無歷史報表
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FinanceLayout>
  );
}
