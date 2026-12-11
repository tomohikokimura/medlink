import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/api/client";
import { useI18n, type Locale } from "@/context/I18nContext";
import type { PlatformMeta, SessionCounts, User } from "@/types/models";

interface AuthContextValue {
  user: User | null;
  counts: SessionCounts;
  meta: PlatformMeta | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    role: "seeker" | "employer";
    primary_occupation_id?: number;
    facility_name?: string;
    facility_type?: string;
    prefecture?: string;
    city?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  switchLocale: (next: Locale) => Promise<void>;
  refreshSession: () => Promise<void>;
  refreshMeta: () => Promise<void>;
}

const defaultCounts: SessionCounts = {
  unread_messages: 0,
  pending_scouts: 0,
  saved_jobs: 0,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { locale, setLocale } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [counts, setCounts] = useState<SessionCounts>(defaultCounts);
  const [meta, setMeta] = useState<PlatformMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const res = await api.session.get();
    setUser(res.user);
    setCounts(res.counts || defaultCounts);
  }, []);

  const refreshMeta = useCallback(async () => {
    const res = await api.meta.get();
    setMeta(res);
  }, []);

  useEffect(() => {
    Promise.all([refreshSession(), refreshMeta()])
      .catch((err) => console.error("Initial bootstrap failed:", err))
      .finally(() => setLoading(false));
  }, [refreshSession, refreshMeta]);

  // Re-fetch localized metadata whenever locale changes
  useEffect(() => {
    if (!loading) {
      refreshMeta().catch(console.error);
    }
  }, [locale, loading, refreshMeta]);

  const switchLocale = useCallback(
    async (next: Locale) => {
      setLocale(next);
      if (user) {
        try {
          const res = await api.session.updateLocale(next);
          setUser(res.user);
        } catch (err) {
          console.error("Failed to persist locale:", err);
        }
      }
      await refreshMeta();
    },
    [setLocale, user, refreshMeta]
  );

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.session.login(email, password);
    setUser(res.user);
    setCounts(res.counts || defaultCounts);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: Parameters<AuthContextValue["register"]>[0]) => {
      const res = await api.session.register(payload);
      setUser(res.user);
      setCounts(defaultCounts);
      await refreshMeta();
      return res.user;
    },
    [refreshMeta]
  );

  const logout = useCallback(async () => {
    await api.session.logout();
    setUser(null);
    setCounts(defaultCounts);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        counts,
        meta,
        loading,
        login,
        register,
        logout,
        switchLocale,
        refreshSession,
        refreshMeta,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
