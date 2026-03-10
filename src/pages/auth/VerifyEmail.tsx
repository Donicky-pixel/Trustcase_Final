import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Mail, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function VerifyEmail() {
  useEffect(() => {
    document.title = "驗證 Email - TrustCase";
  }, []);

  return (
    <AuthLayout>
      <div className="text-center space-y-6">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto">
          <Mail className="w-8 h-8 text-primary-600" />
        </div>

        <div>
          <h1 className="text-h2 text-gray-900 mb-2">請驗證您的 Email</h1>
          <p className="text-body text-gray-600">
            我們已發送驗證信至您的信箱。
            <br />
            請點擊信件中的連結完成驗證。
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-body-sm text-gray-500">
            沒收到信？請檢查垃圾郵件資料夾，或稍後重試。
          </p>
        </div>

        <Button className="w-full h-12" asChild>
          <Link to="/auth/login">前往登入</Link>
        </Button>
      </div>
    </AuthLayout>
  );
}
