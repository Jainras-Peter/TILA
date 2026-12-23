import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as authApi from './auth-api';
import type { LoginRequest, RegisterRequest, User } from '../models/user.model';

interface AuthState {
  ready: boolean;
  user: User | null;
}

interface AuthContextValue extends AuthState {
  login: (details: LoginRequest) => Promise<void>;
  register: (details: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthState>({ user: null, ready: false });

  useEffect(() => {
    const controller = new AbortController();
    async function initialize() {
      let user: User | null = null;
      try {
        user = await authApi.restoreSession(controller.signal);
      } catch {
        // Treat a missing or unavailable session as signed out.
      }
      if (!controller.signal.aborted) {
        setSession({ user, ready: true });
      }
    }
    void initialize();
    return () => controller.abort();
  }, []);

  async function login(details: LoginRequest) {
    setSession({ user: await authApi.login(details), ready: true });
  }

  async function register(details: RegisterRequest) {
    setSession({ user: await authApi.register(details), ready: true });
  }

  async function logout() {
    await authApi.logout();
    setSession({ user: null, ready: true });
  }

  return (
    <AuthContext.Provider value={{ ...session, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error('useAuth requires AuthProvider');
  }
  return auth;
}
