'use client';

import { createContext, useState, useContext, useCallback, useMemo, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { nanoid } from 'nanoid';

interface AuthContextType {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  refresh: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ANON_USER_KEY = 'anon-user-id';

// Account login has been removed. Instead of a real Supabase session we mint a
// stable anonymous identity persisted in localStorage so that the many features
// that rely on a `user.id` (sync device id, OPDS, replica pull, ...) keep
// working locally without authentication.
const getAnonymousUser = (): User => {
  let id: string;
  if (typeof window !== 'undefined') {
    id = localStorage.getItem(ANON_USER_KEY) ?? '';
    if (!id) {
      id = nanoid();
      localStorage.setItem(ANON_USER_KEY, id);
    }
  } else {
    id = 'anon';
  }
  return {
    id,
    aud: 'authenticated',
    role: 'authenticated',
    email: '',
    app_metadata: {},
    user_metadata: {},
    identities: [],
    created_at: new Date(0).toISOString(),
  } as unknown as User;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(() => getAnonymousUser());

  const login = useCallback((_newToken: string, _newUser: User) => {
    setToken(_newToken);
    setUser(_newUser);
  }, []);

  const logout = useCallback(() => {
    // No remote account to sign out of; keep the local anonymous identity.
  }, []);

  // Account login was removed: no remote session to refresh, so this is a
  // no-op that keeps the AuthContextType contract intact.
  const refresh = useCallback(async () => false, []);

  const value = useMemo(
    () => ({ token, user, login, logout, refresh }),
    [token, user, login, logout, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
