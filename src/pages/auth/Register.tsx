import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Building2, Briefcase, Loader2 } from "lucide-react";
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
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { cn } from "@/lib/utils";

const registerSchema = z
  .object({
    role: z.enum(["client", "freelancer"], {
      required_error: "請選擇您的身份",
    }),
    email: z.string().email("請輸入有效的 Email"),
    password: z
      .string()
      .min(8, "密碼需至少 8 字元")
      .regex(/[a-z]/, "密碼需包含小寫字母")
      .regex(/[A-Z]/, "密碼需包含大寫字母")
      .regex(/[0-9]/, "密碼需包含數字"),
    confirmPassword: z.string(),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: "請閱讀並同意使用條款",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "兩次密碼輸入不一致",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const defaultRole = searchParams.get("role") as "client" | "freelancer" | null;

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: defaultRole || undefined,
      email: "",
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
    },
  });

  const watchedRole = form.watch("role");
  const watchedPassword = form.watch("password");

  useEffect(() => {
    document.title = "免費註冊 - TrustCase";
  }, []);

  async function onSubmit(data: RegisterFormData) {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            role: data.role,
          },
        },
      });

      if (error) {
        if (error.message.includes("already registered")) {
          toast({
            variant: "destructive",
            title: "註冊失敗",
            description: "此 Email 已註冊，請直接登入",
          });
        } else {
          toast({
            variant: "destructive",
            title: "註冊失敗",
            description: error.message,
          });
        }
        return;
      }

      toast({
        title: "註冊成功！",
        description: "歡迎加入 TrustCase",
      });

      const redirect = searchParams.get("redirect") || "/";
      navigate(redirect);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "註冊失敗",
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
          <h1 className="text-h2 text-gray-900 mb-2">建立您的帳號</h1>
          <p className="text-body text-gray-600">
            加入 TrustCase，開始安心的外包合作
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Role Selection */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>我想要...</FormLabel>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => field.onChange("client")}
                      className={cn(
                        "p-4 rounded-lg border-2 text-left transition-all",
                        field.value === "client"
                          ? "border-primary-600 bg-primary-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <Building2
                        className={cn(
                          "w-6 h-6 mb-2",
                          field.value === "client"
                            ? "text-primary-600"
                            : "text-gray-400"
                        )}
                      />
                      <p className="font-semibold text-gray-900">發案</p>
                      <p className="text-caption text-gray-500">
                        我有專案需求
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => field.onChange("freelancer")}
                      className={cn(
                        "p-4 rounded-lg border-2 text-left transition-all",
                        field.value === "freelancer"
                          ? "border-primary-600 bg-primary-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <Briefcase
                        className={cn(
                          "w-6 h-6 mb-2",
                          field.value === "freelancer"
                            ? "text-primary-600"
                            : "text-gray-400"
                        )}
                      />
                      <p className="font-semibold text-gray-900">接案</p>
                      <p className="text-caption text-gray-500">
                        我要接案賺錢
                      </p>
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                  <PasswordStrength password={watchedPassword} />
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Confirm Password */}
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>確認密碼</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="h-12 pr-10"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showConfirmPassword ? (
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

            {/* Terms */}
            <FormField
              control={form.control}
              name="agreeToTerms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="font-normal text-body-sm text-gray-600">
                      我同意{" "}
                      <Link
                        to="/terms"
                        className="text-primary-600 hover:underline"
                      >
                        使用條款
                      </Link>{" "}
                      及{" "}
                      <Link
                        to="/privacy"
                        className="text-primary-600 hover:underline"
                      >
                        隱私權政策
                      </Link>
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  註冊中...
                </>
              ) : (
                "免費註冊"
              )}
            </Button>
          </form>
        </Form>

        <SocialAuthButtons isLoading={isLoading} />

        <p className="text-center text-body-sm text-gray-600">
          已經有帳號？{" "}
          <Link
            to="/auth/login"
            className="text-primary-600 font-medium hover:underline"
          >
            立即登入
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
