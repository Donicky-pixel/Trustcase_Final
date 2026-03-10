import { createClient } from "@supabase/supabase-js";
import { useSession } from "@clerk/clerk-react";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSupabase() {
  const { session } = useSession();

  return useMemo(() => {
    const supabaseUrl = (supabase as any).supabaseUrl as string;
    const supabaseKey = (supabase as any).supabaseKey as string;

    console.log("🔗 目前連線的 Supabase URL:", supabaseUrl);

    return createClient(supabaseUrl, supabaseKey, {
      global: {
        fetch: async (url, options: RequestInit = {}) => {
          // 嘗試向 Clerk 索取 supabase 模板的證件
          const clerkToken = await session?.getToken({
            template: "supabase", 
          });

          console.log("🎟️ Clerk Token 狀態:", clerkToken ? "成功獲取！" : "沒拿到 (null)");

          if (clerkToken) {
            // 解析 Token 的簽名特徵 (超強除錯法)
            const prefix = clerkToken.substring(0, 20);
            if (prefix.includes("JSUzI1NiI")) {
              console.log("❌ 糟糕！這是一般的 Clerk Token，代表你的模板沒有成功套用！");
            } else if (prefix.includes("JIUzI1NiI")) {
              console.log("✅ 讚！這是正確的 Supabase HS256 簽名 Token！");
            } else {
              console.log("❓ 未知的 Token 格式:", prefix);
            }
          }

          const headers = new Headers(options.headers);
          if (clerkToken) {
            headers.set("Authorization", `Bearer ${clerkToken}`);
          }

          return fetch(url, { ...options, headers });
        },
      },
    });
  }, [session]);
}