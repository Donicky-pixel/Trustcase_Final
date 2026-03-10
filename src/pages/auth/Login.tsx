// src/pages/auth/Login.tsx
import { useEffect } from "react";
import { SignIn } from "@clerk/clerk-react";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function Login() {
  useEffect(() => {
    document.title = "登入 - TrustCase";
  }, []);
  return (
    <AuthLayout>
      <div className="flex justify-center w-full">
        {/* 使用 Clerk 內建登入元件 */}
        <SignIn
          routing="path"
          path="/auth/login"
          signUpUrl="/auth/register"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </AuthLayout>
  );
}