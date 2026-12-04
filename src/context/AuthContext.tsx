import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as auth from "../services/authService";
import type { AuthUser } from "../types";

type AuthValue = {
  user: AuthUser | null;
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  signInAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let alive = true;
    auth.restoreSession()
      .then(u => { if (alive) setUser(u); })
      .catch(() => {})
      .finally(() => { if (alive) setInitializing(false); });
    const unsubscribe = auth.onSupabaseSignedOut(() => setUser(prev => (prev?.mode === "supabase" ? null : prev)));
    return () => { alive = false; unsubscribe(); };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await auth.signIn(email, password));
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const result = await auth.signUp(name, email, password);
    if (result.user) setUser(result.user);
    return { needsEmailConfirmation: result.needsEmailConfirmation };
  }, []);

  const signInAsGuest = useCallback(async () => {
    setUser(await auth.signInAsGuest());
  }, []);

  const signOut = useCallback(async () => {
    if (user) await auth.signOut(user).catch(() => {});
    setUser(null);
  }, [user]);

  const value = useMemo(
    () => ({ user, initializing, signIn, signUp, signInAsGuest, signOut }),
    [user, initializing, signIn, signUp, signInAsGuest, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
