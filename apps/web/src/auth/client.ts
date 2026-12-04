import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL?.trim();

export const authClient = authUrl
  ? createAuthClient(authUrl, { adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: 'include' } }) })
  : null;

export async function getAccessToken(): Promise<string | null> {
  if (!authClient) return null;
  const { data } = await authClient.getSession();
  return data?.session?.token ?? null;
}
