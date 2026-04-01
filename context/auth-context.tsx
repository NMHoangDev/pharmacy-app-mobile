import React, { createContext, useContext, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';

import type { AuthResponse } from '@/lib/auth-api';

type SessionUser = {
  id?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  role?: string;
};

type AuthContextValue = {
  user: SessionUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loginWithResponse: (payload: AuthResponse) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      loginWithResponse: (payload) => {
        const nextToken =
          (typeof payload.accessToken === 'string' && payload.accessToken) ||
          (typeof payload.token === 'string' && payload.token) ||
          null;
        setToken(nextToken);
        setUser(payload.user ?? null);
      },
      logout: () => {
        setToken(null);
        setUser(null);
      },
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
