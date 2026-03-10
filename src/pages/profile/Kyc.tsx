import { useRef } from "react";
import { useState, useEffect } from "react";
import { ProfileLayoutAuth } from "@/components/profile/ProfileLayoutAuth";
import { useAuth } from "@/hooks/useAuth";
// 1. 替換 import (刪除舊的 supabase，引入新的 useSupabase)
import { useSupabase } from "@/hooks/useSupabase";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import type { KycVerification, IdDocumentType, KycStatus } from "@/types/profile";
import { kycStatusLabels, idDocumentTypeLabels } from "@/types/profile";

export default function ProfileKyc() {
  // 2. 在元件的最上方呼叫 Hook
  const supabase = useSupabase();
  const { user, profile, isLoading: authLoading } = useAuth(true);
  const [kyc, setKyc] = useState<KycVerification | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [documentType, setDocumentType] = useState<IdDocumentType>("national_id");

  // 檔案 state
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  // 三個 input 的 ref
  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);
  const selfieInputRef = useRef<HTMLInputElement | null>(null);

  const openFilePicker = (which: "front" | "back" | "selfie") => {
    if (which === "front") frontInputRef.current?.click();
    if (which === "back") backInputRef.current?.click();
    if (which === "selfie") selfieInputRef.current?.click();
  };

  const onPickFile =
    (which: "front" | "back" | "selfie") =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (!file) return;

        // 只允許圖片（你也可以移除這段）
        if (!file.type.startsWith("image/")) {
          toast.error("請選擇圖片檔（jpg/png）");
          e.target.value = "";
          return;
        }

        if (which === "front") setFrontFile(file);
        if (which === "back") setBackFile(file);
        if (which === "selfie") setSelfieFile(file);

        // 允許再次選同一個檔案也能觸發 onChange
        e.target.value = "";
      };

  useEffect(() => {
    if (profile?.id) {
      fetchKycStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, supabase]);

  const fetchKycStatus = async () => {
    if (!profile?.id) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from("kyc_verifications")
        .select("*")
        .eq("user_id", profile.id)
        .maybeSingle();

      if (data) {
        setKyc(data as unknown as KycVerification);
        setDocumentType(data.document_type as IdDocumentType);
      }
    } catch (error) {
      // No existing KYC record is fine
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitKyc = async () => {
    if (!profile?.id) return;
    setIsSubmitting(true);

    try {
      if (kyc) {
        // Update existing
        const { error } = await supabase
          .from("kyc_verifications")
          .update({
            document_type: documentType,
            status: "submitted",
            submitted_at: new Date().toISOString(),
          })
          .eq("user_id", profile.id);

        if (error) throw error;
      } else {
        // Create new
        const { error } = await supabase
          .from("kyc_verifications")
          .insert({
            user_id: profile.id,
            document_type: documentType,
            status: "submitted",
            submitted_at: new Date().toISOString(),
          });

        if (error) throw error;
      }

      toast.success("驗證申請已提交");
      fetchKycStatus();
    } catch (error) {
      console.error("Error submitting KYC:", error);
      toast.error("提交失敗，請稍後再試");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: KycStatus) => {
    const styles: Record<KycStatus, { variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
      pending: { variant: "secondary", icon: <Clock size={14} /> },
      submitted: { variant: "default", icon: <Clock size={14} /> },
      approved: { variant: "default", icon: <CheckCircle2 size={14} /> },
      rejected: { variant: "destructive", icon: <XCircle size={14} /> },
    };

    const { variant, icon } = styles[status];

    return (
      <Badge variant={variant} className="flex items-center gap-1">
        {icon}
        {kycStatusLabels[status]}
      </Badge>
    );
  };

  if (authLoading || isLoading) {
    return (
      <ProfileLayoutAuth title="KYC 驗證">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </ProfileLayoutAuth>
    );
  }

  const isPending = !kyc || kyc.status === "pending";
  const isSubmitted = kyc?.status === "submitted";
  const isApproved = kyc?.status === "approved";
  const isRejected = kyc?.status === "rejected";

  return (
    <ProfileLayoutAuth title="KYC 驗證">
      <div className="space-y-6">
        {/* Status Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg">驗證狀態</CardTitle>
            {kyc && getStatusBadge(kyc.status)}
          </CardHeader>
          <CardContent>
            {isApproved ? (
              <div className="flex items-center gap-3 text-green-600">
                <CheckCircle2 size={24} />
                <span>您已完成身份驗證</span>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-gray-600">完成身份驗證可：</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-500" />
                    解鎖完整平台功能
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-500" />
                    提升案主/接案者信任
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-500" />
                    進行金流操作
                  </li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rejection Message */}
        {isRejected && kyc?.rejection_reason && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">驗證失敗</p>
                  <p className="text-sm text-red-600 mt-1">
                    {kyc.rejection_reason}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Verification Form */}
        {!isApproved && !isSubmitted && (
          <div className="space-y-6">
            {/* Step 1: Document Type */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center">
                  1
                </span>
                <Label className="text-base font-medium">選擇證件類型</Label>
              </div>
              <RadioGroup
                value={documentType}
                onValueChange={(v) => setDocumentType(v as IdDocumentType)}
                className="grid grid-cols-3 gap-4"
              >
                {Object.entries(idDocumentTypeLabels).map(([value, label]) => (
                  <div key={value}>
                    <RadioGroupItem
                      value={value}
                      id={value}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={value}
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                    >
                      {label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {/* Step 2: Upload Documents */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center">
                  2
                </span>
                <Label className="text-base font-medium">上傳證件</Label>
              </div>
              <input
                ref={frontInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickFile("front")}
              />
              <input
                ref={backInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickFile("back")}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openFilePicker("front")}
                  onKeyDown={(e) => e.key === "Enter" && openFilePicker("front")}
                  className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
                >
                  <Upload className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">證件正面</p>
                  <p className="text-xs text-gray-400 mt-1">拖曳上傳或點擊選擇</p>

                  {frontFile && (
                    <p className="text-xs mt-3 text-gray-600 break-all">
                      已選擇：{frontFile.name}
                    </p>
                  )}
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openFilePicker("back")}
                  onKeyDown={(e) => e.key === "Enter" && openFilePicker("back")}
                  className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
                  <Upload className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">證件反面</p>
                  <p className="text-xs text-gray-400 mt-1">拖曳上傳或點擊選擇</p>
                  {backFile && (
                    <p className="text-xs mt-3 text-gray-600 break-all">
                      已選擇：{backFile.name}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3: Selfie */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center">
                  3
                </span>
                <Label className="text-base font-medium">自拍驗證</Label>
              </div>
              <p className="text-sm text-gray-500">
                請手持證件自拍，確保臉部與證件清晰可見
              </p>
              <input
                ref={selfieInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickFile("selfie")}
              />

              <div
                role="button"
                tabIndex={0}
                onClick={() => openFilePicker("selfie")}
                onKeyDown={(e) => e.key === "Enter" && openFilePicker("selfie")}
                className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer max-w-xs"
              >
                <Upload className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">拖曳上傳或點擊選擇</p>
                {selfieFile && (
                  <p className="text-xs mt-3 text-gray-600 break-all">
                    已選擇：{selfieFile.name}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <Button onClick={handleSubmitKyc} disabled={isSubmitting}>
                {isSubmitting ? "提交中..." : "提交驗證"}
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                驗證通常於 1-3 個工作日內完成
              </p>
            </div>
          </div>
        )}

        {/* Submitted State */}
        {isSubmitted && (
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Clock className="text-blue-500" />
                <div>
                  <p className="font-medium text-blue-800">驗證審核中</p>
                  <p className="text-sm text-blue-600 mt-1">
                    您的驗證申請正在審核中，通常於 1-3 個工作日內完成
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ProfileLayoutAuth>
  );
}