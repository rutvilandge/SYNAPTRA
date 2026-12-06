import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface SignedInUser {
  id: string;
  email: string;
  name: string;
}

interface AuthContextValue {
  user: SignedInUser | null;
  loading: boolean;
  error: string | null;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  updateProfile(name: string): Promise<void>;
  refresh(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function authRequest<T>(path: string, body?: unknown, method?: string): Promise<T> {
  const init: RequestInit = {
    method: method ?? (body === undefined ? 'GET' : 'POST'),
    credentials: 'include',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  };
  const response = await fetch(`/api/auth${path}`, init);
  if (response.status === 204) return undefined as T;
  const data = await response.json() as T & { error?: { message?: string } };
  if (!response.ok) throw new Error(data.error?.message ?? 'Authentication could not be completed.');
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await authRequest<{ user: SignedInUser | null }>('/session');
      setUser(result.user);
      setError(null);
    } catch (cause) {
      setUser(null);
      setError(cause instanceof Error ? cause.message : 'Could not restore your session.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const signIn = useCallback(async (email: string, password: string) => {
    await authRequest('/signin', { email, password });
    await refresh();
  }, [refresh]);
  const signUp = useCallback(async (name: string, email: string, password: string) => {
    await authRequest('/signup', { name, email, password });
    await refresh();
  }, [refresh]);
  const signOut = useCallback(async () => {
    await authRequest('/signout', {});
    setUser(null);
  }, []);
  const updateProfile = useCallback(async (name: string) => {
    await authRequest('/profile', { name }, 'PATCH');
    await refresh();
  }, [refresh]);

  const value = useMemo(() => ({ user, loading, error, signIn, signUp, signOut, updateProfile, refresh }), [user, loading, error, signIn, signUp, signOut, updateProfile, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
