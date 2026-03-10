// src/pages/auth/Register.tsx
import { useEffect } from "react";
import { SignUp } from "@clerk/clerk-react";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function Register() {
  useEffect(() => {
    document.title = "免費註冊 - TrustCase";
  }, []);
  return (
    <AuthLayout>
      <div className="flex justify-center w-full">
        {/* 使用 Clerk 內建註冊元件 */}
        <SignUp
          routing="path"
          path="/auth/register"
          signInUrl="/auth/login"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </AuthLayout>
  );
}