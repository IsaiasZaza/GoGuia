import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getStoredUser, isLoggedIn, logout, type AuthUser } from "../services/auth";
import { hydrateSession, onSessionChange } from "../session";

interface AuthState {
  user: AuthUser | null;
  pronto: boolean;
  sair: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({ user: null, pronto: false, sair: async () => undefined });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [pronto, setPronto] = useState(false);

  const sync = useCallback(() => {
    setUser(isLoggedIn() ? getStoredUser() : null);
  }, []);

  useEffect(() => {
    let ativo = true;
    hydrateSession().finally(() => {
      if (!ativo) return;
      sync();
      setPronto(true);
    });
    const parar = onSessionChange(sync);
    return () => {
      ativo = false;
      parar();
    };
  }, [sync]);

  const sair = useCallback(async () => {
    try {
      await logout();
    } finally {
      sync();
    }
  }, [sync]);

  const valor = useMemo(() => ({ user, pronto, sair }), [user, pronto, sair]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
