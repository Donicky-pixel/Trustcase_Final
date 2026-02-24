import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom"; // 增加 useLocationimport { supabase } from "@/integrations/supabase/client";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { Tables } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;

interface AuthState {
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth(requireAuth = false) {
  const navigate = useNavigate();
  const location = useLocation();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    let isMounted = true;

    async function getSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
             
        if (!isMounted) return;

        if (session?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", session.user.id)
            .maybeSingle();

          setAuthState({
            user: session.user,
            profile: profile,
            isLoading: false,
            isAuthenticated: true,
          });
        } else {
          setAuthState({
            user: null,
            profile: null,
            isLoading: false,
            isAuthenticated: false,
          });

          // 只有在需要認證，且目前不在登入頁時才跳轉
          if (requireAuth && location.pathname !== "/auth/login") {
            navigate("/auth/login?redirect=" + encodeURIComponent(location.pathname), { replace: true });
          }
          // if (requireAuth) {
          //   navigate("/auth/login?redirect=" + encodeURIComponent(window.location.pathname));
          // }
        }
      } catch (error) {
        console.error("Auth error:", error);
        setAuthState({
          user: null,
          profile: null,
          isLoading: false,
          isAuthenticated: false,
        });
      }
    }

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      if (event === "SIGNED_OUT") {
        setAuthState({ user: null, profile: null, isLoading: false, isAuthenticated: false });
        if (requireAuth) navigate("/auth/login", { replace: true });
      } else if (session) {
        getSession(); // 重新取得最新 profile
      }
    });
    // const { data: { subscription } } = supabase.auth.onAuthStateChange(
    //   async (event, session) => {
    //     if (!isMounted) return;

    //     if (session?.user) {
    //       const { data: profile } = await supabase
    //         .from("profiles")
    //         .select("*")
    //         .eq("user_id", session.user.id)
    //         .maybeSingle();

    //       setAuthState({
    //         user: session.user,
    //         profile: profile,
    //         isLoading: false,
    //         isAuthenticated: true,
    //       });
    //     } else {
    //       setAuthState({
    //         user: null,
    //         profile: null,
    //         isLoading: false,
    //         isAuthenticated: false,
    //       });

    //       if (requireAuth) {
    //         navigate("/auth/login?redirect=" + encodeURIComponent(window.location.pathname));
    //       }
    //     }
    //   }
    // );
   
    
    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  // }, [navigate, requireAuth]);
  }, [navigate, requireAuth, location.pathname]);

  const signOut = async () => {
    await supabase.auth.signOut();
    // navigate("/");
    navigate("/", { replace: true });
  };

  return { ...authState, signOut };
}