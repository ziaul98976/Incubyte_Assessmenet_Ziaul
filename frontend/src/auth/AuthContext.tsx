import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ApiError, request } from "../api/client";
import type { Session, User } from "../types";

interface Auth {
  user?: User;
  signIn: (path: "login" | "register", body: object) => Promise<void>;
  signOut: () => void;
  /** An authenticated request that signs the user out if the token is rejected. */
  api: <T>(path: string, options?: { method?: string; body?: unknown }) => Promise<T>;
}

const AuthContext = createContext<Auth | null>(null);
const KEY = "session";

function storedSession(): Session | undefined {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(storedSession);

  const signOut = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(undefined);
  }, []);

  const signIn = useCallback(async (path: "login" | "register", body: object) => {
    const next = await request<Session>(`/auth/${path}`, { method: "POST", body });
    localStorage.setItem(KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const api = useCallback(
    async <T,>(path: string, options: { method?: string; body?: unknown } = {}) => {
      try {
        return await request<T>(path, { ...options, token: session?.token });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) signOut();
        throw error;
      }
    },
    [session?.token, signOut],
  );

  const value = useMemo(() => ({ user: session?.user, signIn, signOut, api }), [session, signIn, signOut, api]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
}
