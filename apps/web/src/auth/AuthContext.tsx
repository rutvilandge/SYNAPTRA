import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authClient } from './client';

export interface SignedInUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
}

interface AuthContextValue {
  user: SignedInUser | null;
  loading: boolean;
  error: string | null;
  configured: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  updateProfile(name: string): Promise<void>;
  refresh(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const messageOf = (error: unknown) => error instanceof Error ? error.message : 'Authentication could not be completed.';

function throwIfAuthError(result: unknown) {
  if (!result || typeof result !== 'object' || !('error' in result)) return;
  const error = result.error;
  if (!error) return;
  const message = typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string'
    ? error.message
    : 'Neon Auth could not complete the request.';
  throw new Error(message);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!authClient) { setUser(null); setLoading(false); return; }
    try {
      const result = await authClient.getSession();
      throwIfAuthError(result);
      setUser(result.data?.user ? result.data.user as SignedInUser : null);
      setError(null);
    } catch (cause) { setError(messageOf(cause)); setUser(null); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!authClient) throw new Error('Neon Auth is not configured for this application yet.');
    const result = await authClient.signIn.email({ email, password });
    throwIfAuthError(result);
    await refresh();
  }, [refresh]);
  const signUp = useCallback(async (name: string, email: string, password: string) => {
    if (!authClient) throw new Error('Neon Auth is not configured for this application yet.');
    const result = await authClient.signUp.email({ name, email, password, callbackURL: `${window.location.origin}/app` });
    throwIfAuthError(result);
    await refresh();
  }, [refresh]);
  const signOut = useCallback(async () => {
    if (authClient) {
      const result = await authClient.signOut();
      throwIfAuthError(result);
    }
    setUser(null);
  }, []);
  const resetPassword = useCallback(async (email: string) => {
    if (!authClient) throw new Error('Neon Auth is not configured for this application yet.');
    const result = await authClient.requestPasswordReset({ email, redirectTo: `${window.location.origin}/auth?flow=reset` });
    throwIfAuthError(result);
  }, []);
  const updateProfile = useCallback(async (name: string) => {
    if (!authClient) throw new Error('Neon Auth is not configured for this application yet.');
    const result = await authClient.updateUser({ name });
    throwIfAuthError(result);
    await refresh();
  }, [refresh]);

  const value = useMemo(() => ({ user, loading, error, configured: Boolean(authClient), signIn, signUp, signOut, resetPassword, updateProfile, refresh }), [user, loading, error, signIn, signUp, signOut, resetPassword, updateProfile, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
