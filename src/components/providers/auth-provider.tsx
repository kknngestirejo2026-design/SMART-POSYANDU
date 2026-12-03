"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { DEMO_PROFILES } from "@/lib/demo-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile, UserRole } from "@/types/database";

const DEMO_USER_KEY = "smart_posyandu_demo_user_v1";

interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  isAdmin: boolean;
  isKader: boolean;
  isStaff: boolean;
  isParent: boolean;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signUpParent: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
  }) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
  signInDemo: (role: UserRole) => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const isDemoMode = !isSupabaseConfigured();

  const loadSupabaseProfile = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return null;
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authUser.id)
      .single();

    if (profile) return profile as Profile;

    return {
      id: authUser.id,
      full_name:
        (authUser.user_metadata?.full_name as string) ||
        authUser.email?.split("@")[0] ||
        "Pengguna",
      email: authUser.email ?? "",
      role: "orang_tua",
      phone: (authUser.user_metadata?.phone as string) || null,
      avatar_url: null,
      is_active: true,
      created_at: authUser.created_at,
    } satisfies Profile;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (isDemoMode) {
      if (typeof window !== "undefined") {
        const storedId = window.localStorage.getItem(DEMO_USER_KEY);
        const found = DEMO_PROFILES.find((p) => p.id === storedId) ?? null;
        setUser(found);
      }
      setLoading(false);
      return;
    }

    try {
      const profile = await loadSupabaseProfile();
      setUser(profile);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, loadSupabaseProfile]);

  useEffect(() => {
    refreshProfile();

    if (isDemoMode) return;
    const supabase = createClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setUser(null);
        setLoading(false);
        return;
      }
      const profile = await loadSupabaseProfile();
      setUser(profile);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isDemoMode, loadSupabaseProfile, refreshProfile]);

  const signInWithEmail = async (email: string, password: string) => {
    const supabase = createClient();
    if (!supabase) {
      return {
        error:
          "Supabase belum dikonfigurasi. Gunakan Mode Demo atau isi file .env.local.",
      };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { error: "Email atau kata sandi tidak sesuai." };
    }
    await refreshProfile();
    return { error: null };
  };

  const signUpParent = async (payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
  }) => {
    const supabase = createClient();
    if (!supabase) {
      return {
        error:
          "Pendaftaran akun baru membutuhkan koneksi Supabase. Silakan gunakan Mode Demo untuk pratinjau.",
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName.trim(),
          phone: payload.phone.trim(),
        },
      },
    });

    if (error) {
      return { error: error.message };
    }

    if (data.user && !data.session) {
      return { error: null, needsConfirmation: true };
    }

    await refreshProfile();
    return { error: null, needsConfirmation: false };
  };

  const signInDemo = (role: UserRole) => {
    if (!isDemoMode) return;
    const found =
      DEMO_PROFILES.find((p) => p.role === role) ?? DEMO_PROFILES[0];
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DEMO_USER_KEY, found.id);
    }
    setUser(found);
    setLoading(false);
    router.push("/");
  };

  const signOut = async () => {
    if (isDemoMode) {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(DEMO_USER_KEY);
      }
      setUser(null);
      router.push("/login");
      return;
    }

    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    router.push("/login");
  };

  const updatePassword = async (newPassword: string) => {
    if (isDemoMode) {
      return { error: null };
    }
    const supabase = createClient();
    if (!supabase) return { error: "Koneksi Supabase tidak tersedia." };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    return { error: null };
  };

  const isAdmin = user?.role === "admin";
  const isKader = user?.role === "kader";
  const isStaff = isAdmin || isKader;
  const isParent = user?.role === "orang_tua";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        isAdmin,
        isKader,
        isStaff,
        isParent,
        signInWithEmail,
        signUpParent,
        signInDemo,
        signOut,
        refreshProfile,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}
