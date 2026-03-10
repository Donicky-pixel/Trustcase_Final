import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth as useClerkAuth, useUser } from "@clerk/clerk-react";
import { useSupabase } from "@/hooks/useSupabase";

export function useAuth(requireAuth = false) {
  const navigate = useNavigate();
  const location = useLocation();
  const supabase = useSupabase();
  const { isLoaded, isSignedIn, signOut: clerkSignOut } = useClerkAuth();
  const { user } = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setProfile(null);
      setProfileLoading(false);
      if (requireAuth && !location.pathname.startsWith("/auth")) {
        navigate("/auth/login", { replace: true });
      }
      return;
    }

    async function syncAndFetchProfile() {
      if (!user) return;
      try {
        // 1. 單純去資料庫找看看這個人存不存在
        const { data: dbUser, error } = await supabase
          .from("users")
          .select("*")
          .eq("clerk_user_id", user.id)
          .maybeSingle();

        // 💡 關鍵邏輯：如果資料庫「沒有」這個人
        // 代表他是剛註冊的全新用戶，我們直接送他去選身分，不要在這裡寫入資料庫！
        if (!dbUser) {
          if (location.pathname !== "/auth/role-selection") {
            navigate("/auth/role-selection", { replace: true });
          }
          setProfileLoading(false);
          return; // 提早結束，等待用戶在選擇頁面點擊按鈕
        }

        // 如果資料庫「有」這個人，代表他選過身分了，正常載入
        setProfile({ ...dbUser, role: dbUser.identity_type });

      } catch (err: any) {
        console.error("Auth Hook 執行錯誤:", err.message);
      } finally {
        setProfileLoading(false);
      }
    }

    syncAndFetchProfile();

    // 監聽自定義事件，讓上傳大頭貼後可以即時刷新
    const handleProfileUpdate = () => syncAndFetchProfile();
    window.addEventListener("profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("profile-updated", handleProfileUpdate);
  }, [isLoaded, isSignedIn, user?.id, location.pathname, navigate, supabase]);

  return { user, profile, isLoading: !isLoaded || profileLoading, isAuthenticated: !!isSignedIn, signOut: clerkSignOut };
}