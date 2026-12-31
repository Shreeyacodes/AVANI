import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type UserRole = "admin" | "user";

type AuthState = {
  isAuthenticated: boolean;
  role: UserRole | null;
  email: string | null;
  initialized: boolean;
};

type AuthContextValue = AuthState & {
  signIn: (email: string, role: UserRole) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>(() => {
    try {
      const raw = localStorage.getItem("avani_auth");
      if (raw) return { initialized: false, ...(JSON.parse(raw) as Omit<AuthState, "initialized">) } as AuthState;
    } catch {}
    return { isAuthenticated: false, role: null, email: null, initialized: false };
  });

  useEffect(() => {
    try {
      localStorage.setItem("avani_auth", JSON.stringify(state));
    } catch {}
  }, [state]);

  const determineRoleFromEmail = (email: string): UserRole => {
    const target = email.toLowerCase();
    const envSingle = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.toLowerCase();
    const envListRaw = (import.meta.env.VITE_ADMIN_EMAILS as string | undefined) || "";
    const envList = envListRaw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const localSingle = (localStorage.getItem("admin_email") || "").toLowerCase();
    let localList: string[] = [];
    try { localList = JSON.parse(localStorage.getItem("admin_emails") || "[]"); } catch {}
    localList = Array.isArray(localList) ? localList.map((s) => String(s).toLowerCase()) : [];

    if (envSingle && target === envSingle) return "admin";
    if (envList.includes(target)) return "admin";
    if (!envSingle && !envList.length && localSingle && target === localSingle) return "admin";
    if (!envSingle && !envList.length && localList.includes(target)) return "admin";
    return "user";
  };

  // Sync Supabase auth if configured
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState((s) => ({ ...s, initialized: true }));
      return;
    }
    supabase.auth
      .getUser()
      .then(({ data }) => {
        const email = data.user?.email;
        if (email) {
          const role = determineRoleFromEmail(email);
          setState({ isAuthenticated: true, role, email, initialized: true });
        } else {
          setState((s) => ({ ...s, initialized: true }));
        }
      })
      .catch(() => setState((s) => ({ ...s, initialized: true })));
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const email = session?.user?.email || null;
      if (email) {
        const role = determineRoleFromEmail(email);
        setState({ isAuthenticated: true, role, email, initialized: true });
      } else {
        setState({ isAuthenticated: false, role: null, email: null, initialized: true });
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn: (email, role) => setState({ isAuthenticated: true, role, email, initialized: true }),
      signOut: () => setState({ isAuthenticated: false, role: null, email: null, initialized: true }),
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};


