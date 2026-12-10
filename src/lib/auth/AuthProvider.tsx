"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getApi, type AuthUser } from "@/lib/api";

interface AuthState {
  user: AuthUser | null;
  ready: boolean;
}

const AuthContext = createContext<AuthState>({ user: null, ready: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, ready: false });

  useEffect(() => {
    const api = getApi();
    let alive = true;
    api.getUser().then((user) => alive && setState({ user, ready: true }));
    const off = api.onAuthChange((user) => setState({ user, ready: true }));
    return () => {
      alive = false;
      off();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
