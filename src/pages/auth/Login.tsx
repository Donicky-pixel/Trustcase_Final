import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";

const loginSchema = z.object({
  email: z.string().email("請輸入有效的 Email"),
  password: z.string().min(1, "請輸入密碼"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  useEffect(() => {
    document.title = "登入 - TrustCase";
  }, []);

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast({
            variant: "destructive",
            title: "登入失敗",
            description: "Email 或密碼錯誤",
          });
        } else if (error.message.includes("Email not confirmed")) {
          toast({
            variant: "destructive",
            title: "請先驗證您的 Email",
            description: "請檢查您的信箱並點擊驗證連結",
          });
        } else {
          toast({
            variant: "destructive",
            title: "登入失敗",
            description: error.message,
          });
        }
        return;
      }
      
      toast({
        title: "登入成功！",
        description: "正在前往您的 Dashboard",
      });

      // ✅ 1) 設定角色（先用 email 規則，之後你再改成真正的 user.profile.role）
      const role =
        data.email.toLowerCase().includes("freelancer") ? "freelancer" : "client";
      localStorage.setItem("role", role);

      const redirect = searchParams.get("redirect") || "/dashboard";
      navigate(redirect);

      // toast({
      //   title: "登入成功！",
      //   description: "正在前往您的 Dashboard",
      // });

      // const redirect = searchParams.get("redirect") || "/dashboard";
      // navigate(redirect);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "登入失敗",
        description: "發生未知錯誤，請稍後再試",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="text-center lg:text-left">
          <h1 className="text-h2 text-gray-900 mb-2">歡迎回來</h1>
          <p className="text-body text-gray-600">
            登入您的 TrustCase 帳號
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      className="h-12"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>密碼</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="h-12 pr-10"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="font-normal text-body-sm text-gray-600 cursor-pointer">
                      記住我的登入狀態
                    </FormLabel>
                  </FormItem>
                )}
              />
              <Link
                to="/auth/forgot-password"
                className="text-body-sm text-primary-600 hover:underline"
              >
                忘記密碼？
              </Link>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  登入中...
                </>
              ) : (
                "登入"
              )}
            </Button>
          </form>
        </Form>

        <SocialAuthButtons isLoading={isLoading} />

        <p className="text-center text-body-sm text-gray-600">
          還沒有帳號？{" "}
          <Link
            to="/auth/register"
            className="text-primary-600 font-medium hover:underline"
          >
            免費註冊
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
