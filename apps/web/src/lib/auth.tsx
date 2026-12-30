"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ApiError, api } from "./api";

export type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  coverUrl?: string | null;
  bio: string;
  linkedAccounts?: { google: boolean; github: boolean; ieee: boolean; password: boolean };
  profileVisibility?: "PUBLIC" | "PRIVATE" | "UNLISTED";
  showEmail?: boolean;
  location?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  emailNotifications?: boolean;
  inAppNotifications?: boolean;
  securityNotifications?: boolean;
  searchIndexing?: boolean;
  publicAuthorAttribution?: boolean;
  createdAt?: string;
};
type AuthContextValue = {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const result = await api<{ user: User }>("/auth/me");
      setUser(result.user);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
      } else {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => setLoading(false));
  }, [refresh]);

  const signOut = useCallback(async () => {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, refresh, signOut }), [user, loading, refresh, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
