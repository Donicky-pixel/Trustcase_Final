import { useUser } from "@clerk/clerk-react";
import { useSupabase } from "@/hooks/useSupabase";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, User, Loader2 } from "lucide-react";
import { useState } from "react";

export default function RoleSelection() {
  const { user } = useUser();
  const supabase = useSupabase();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleSelect = async (selectedRole: "client" | "freelancer") => {
    if (!user || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      // 準備要寫入資料庫的預設資訊
      const email = user.primaryEmailAddress?.emailAddress || "";
      const defaultName = user.fullName || email.split("@")[0] || "新用戶";

      // 🚀 關鍵邏輯：在這裡才執行第一次的「資料庫寫入 (Insert)」
      // 由於這時候傳入的 selectedRole 絕對是合法的 "client" 或是 "freelancer"，資料庫不會再報錯！
      const { error } = await supabase
        .from("users")
        .insert([{
          clerk_user_id: user.id,
          email: email,
          display_name: defaultName,
          avatar_url: user.imageUrl || null,
          identity_type: selectedRole, // 合法身分！
          kyc_status: "unverified"
        }]);

      if (error) {
         // 如果遇到不可預期的衝突，嘗試用更新的方式覆蓋
         const { error: updateErr } = await supabase
            .from("users")
            .update({ identity_type: selectedRole, display_name: defaultName })
            .eq("clerk_user_id", user.id);
         if (updateErr) throw updateErr;
      }

      // 同步本地角色，讓側邊欄能立刻切換選單
      localStorage.setItem("role", selectedRole);
      
      toast.success("身分設定成功！歡迎加入 TrustCase。");
      
      // 寫入成功後，跳轉進入 Dashboard
      navigate("/dashboard", { replace: true });
    } catch (error: any) {
      toast.error(`設定失敗：${error.message}`);
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="max-w-md w-full text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900">歡迎加入 TrustCase</h1>
        <p className="text-gray-500 mt-2 text-lg">請選擇您在平台上的主要身分</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
        <Card className="cursor-pointer border-2 hover:border-primary-500 transition-all p-4 shadow-sm hover:shadow-md" onClick={() => handleRoleSelect("client")}>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mb-2">
              <Briefcase className="w-8 h-8 text-primary-600" />
            </div>
            <CardTitle className="text-xl">我是案主</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-500 text-center">
            我有開發需求，需要尋找優秀的工程人才或團隊。
          </CardContent>
        </Card>

        <Card className="cursor-pointer border-2 hover:border-secondary-500 transition-all p-4 shadow-sm hover:shadow-md" onClick={() => handleRoleSelect("freelancer")}>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-secondary-50 rounded-full flex items-center justify-center mb-2">
              <User className="w-8 h-8 text-secondary-600" />
            </div>
            <CardTitle className="text-xl">我是接案者</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-500 text-center">
            我有專業技能，正在尋找高品質的軟體開發案件。
          </CardContent>
        </Card>
      </div>
      
      {isSubmitting && (
        <div className="mt-8 flex items-center gap-2 text-primary-600 font-medium">
          <Loader2 className="w-5 h-5 animate-spin" />
          正在為您設定控制台...
        </div>
      )}
    </div>
  );
}