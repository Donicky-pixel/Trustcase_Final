import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Mail, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { AuthLayout } from "@/components/auth/AuthLayout";

const forgotPasswordSchema = z.object({
  email: z.string().email("請輸入有效的 Email"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  useEffect(() => {
    document.title = "忘記密碼 - TrustCase";
  }, []);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  async function onSubmit(data: ForgotPasswordFormData) {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "發送失敗",
          description: error.message,
        });
        return;
      }

      setSubmittedEmail(data.email);
      setIsSubmitted(true);
      setResendCooldown(60);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "發送失敗",
        description: "發生未知錯誤，請稍後再試",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0) return;
    
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(submittedEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "發送失敗",
          description: error.message,
        });
        return;
      }

      toast({
        title: "已重新發送",
        description: "請檢查您的信箱",
      });
      setResendCooldown(60);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "發送失敗",
        description: "發生未知錯誤，請稍後再試",
      });
    } finally {
      setIsLoading(false);
    }
  }

  // Mask email for display
  const maskedEmail = submittedEmail.replace(
    /^(.{3}).*(@.*)$/,
    "$1***$2"
  );

  if (isSubmitted) {
    return (
      <AuthLayout>
        <div className="text-center space-y-6">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          
          <div>
            <h1 className="text-h2 text-gray-900 mb-2">重設連結已發送</h1>
            <p className="text-body text-gray-600">
              我們已發送密碼重設連結至：
            </p>
            <p className="text-body font-medium text-gray-900 mt-1">
              {maskedEmail}
            </p>
          </div>

          <p className="text-body-sm text-gray-500">
            請檢查您的收件匣（或垃圾郵件資料夾），
            <br />
            連結將於 24 小時後失效。
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="flex-1 h-12" asChild>
              <Link to="/auth/login">返回登入</Link>
            </Button>
            <Button
              onClick={handleResend}
              disabled={resendCooldown > 0 || isLoading}
              className="flex-1 h-12"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              {resendCooldown > 0 ? `重新發送 (${resendCooldown}s)` : "重新發送"}
            </Button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="text-center lg:text-left">
          <h1 className="text-h2 text-gray-900 mb-2">忘記密碼？</h1>
          <p className="text-body text-gray-600">
            請輸入您註冊時使用的 Email，我們將發送密碼重設連結給您。
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="email"
                        placeholder="your@email.com"
                        className="h-12 pl-10"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full h-12"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  發送中...
                </>
              ) : (
                "發送重設連結"
              )}
            </Button>
          </form>
        </Form>

        <Link
          to="/auth/login"
          className="flex items-center justify-center gap-2 text-body-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          返回登入
        </Link>
      </div>
    </AuthLayout>
  );
}
