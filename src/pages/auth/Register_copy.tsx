import { SignUp } from "@clerk/clerk-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { useEffect } from "react";

export default function Register() {
  useEffect(() => {
    document.title = "免費註冊 - TrustCase";
  }, []);

  return (
    <AuthLayout>
      <div className="flex flex-col items-center">
        <SignUp
          routing="path"
          path="/auth/register"
          signInUrl="/auth/login"
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "shadow-none border-none p-0 bg-transparent",
              headerTitle: "text-h2 text-gray-900 text-center lg:text-left",
              headerSubtitle: "text-body text-gray-600 text-center lg:text-left",
              socialButtonsBlockButton: "h-12 border-gray-200",
              formButtonPrimary: "bg-primary-600 hover:bg-primary-700 h-12",
              formFieldInput: "h-12",
              footerActionLink: "text-primary-600 hover:text-primary-700 font-medium",
            }
          }}
        />
      </div>
    </AuthLayout>
  );
}
