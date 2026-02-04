import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;

interface AuthState {
  user: any | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth(requireAuth = false) {
  const navigate = useNavigate();
  const { user, isLoaded: isUserLoaded, isSignedIn } = useUser();
  const { signOut: clerkSignOut } = useClerkAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      if (isSignedIn && user) {
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

          setProfile(profile);
        } catch (error) {
          console.error("Error fetching profile:", error);
        } finally {
          setIsProfileLoading(false);
        }
      } else {
        setProfile(null);
        setIsProfileLoading(false);
      }
    }

    if (isUserLoaded) {
      if (isSignedIn) {
        fetchProfile();
      } else {
        setIsProfileLoading(false);
        if (requireAuth) {
          navigate("/auth/login?redirect=" + encodeURIComponent(window.location.pathname));
        }
      }
    }
  }, [isUserLoaded, isSignedIn, user, requireAuth, navigate]);

  const signOut = async () => {
    await clerkSignOut();
    navigate("/");
  };

  return {
    user: user,
    profile: profile,
    isLoading: !isUserLoaded || isProfileLoading,
    isAuthenticated: !!isSignedIn,
    signOut
  };
}
