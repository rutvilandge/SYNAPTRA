import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { beforeAll, beforeEach, afterAll, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => {
  const users = new Map<string, { id: string; email: string; displayName: string; passwordHash: string }>();
  const sessions = new Map<string, { userId: string; tokenHash: string; expiresAt: Date }>();
  const createUser = vi.fn(async ({ data }: { data: { id: string; email: string; displayName: string; passwordHash: string } }) => {
    if ([...users.values()].some((user) => user.email === data.email)) throw Object.assign(new Error('Duplicate'), { code: 'P2002' });
    users.set(data.id, data);
    return data;
  });
  const tx = {
    user: { create: createUser },
    workspace: { create: vi.fn(async () => ({ id: 'workspace-test' })) },
    activityLog: { create: vi.fn(async () => ({})) },
  };
  const prisma = {
    $transaction: vi.fn(async (callback: (transaction: typeof tx) => Promise<unknown>) => callback(tx)),
    user: {
      create: createUser,
      findUnique: vi.fn(async ({ where }: { where: { email: string } }) => [...users.values()].find((user) => user.email === where.email) ?? null),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: { displayName: string } }) => {
        const user = users.get(where.id)!; const updated = { ...user, displayName: data.displayName }; users.set(user.id, updated); return updated;
      }),
    },
    authSession: {
      create: vi.fn(async ({ data }: { data: { userId: string; tokenHash: string; expiresAt: Date } }) => { sessions.set(data.tokenHash, data); return data; }),
      findFirst: vi.fn(async ({ where }: { where: { tokenHash: string; expiresAt: { gt: Date } } }) => {
        const session = sessions.get(where.tokenHash);
        if (!session || session.expiresAt <= where.expiresAt.gt) return null;
        return { ...session, user: users.get(session.userId) };
      }),
      deleteMany: vi.fn(async ({ where }: { where: { tokenHash: string } }) => ({ count: Number(sessions.delete(where.tokenHash)) })),
    },
  };
  return { users, sessions, prisma };
});

vi.mock('../db/client.js', () => ({ prisma: store.prisma }));

const { authRouter } = await import('./auth.js');

describe('application-owned authentication', () => {
  const app = express().use(express.json()).use('/api/auth', authRouter);
  const server = createServer(app);
  let baseUrl = '';

  beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });
  beforeEach(() => { store.users.clear(); store.sessions.clear(); vi.clearAllMocks(); });

  it('registers, restores, signs out, and signs in with an HTTP-only session cookie', async () => {
    const signup = await fetch(`${baseUrl}/api/auth/signup`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Rutvi', email: 'Test@Example.com', password: 'a-long-test-password' }) });
    expect(signup.status).toBe(201);
    expect(signup.headers.get('set-cookie')).toContain('HttpOnly');
    expect(signup.headers.get('set-cookie')).toContain('SameSite=Lax');
    const signupBody = await signup.json() as { user: { email: string; name: string } };
    expect(signupBody.user).toEqual(expect.objectContaining({ email: 'test@example.com', name: 'Rutvi' }));
    const cookie = signup.headers.get('set-cookie')!.split(';')[0]!;
    const restored = await fetch(`${baseUrl}/api/auth/session`, { headers: { cookie } });
    expect(await restored.json()).toEqual({ user: signupBody.user });

    const signout = await fetch(`${baseUrl}/api/auth/signout`, { method: 'POST', headers: { cookie } });
    expect(signout.status).toBe(204);
    expect(signout.headers.get('set-cookie')).toContain('Max-Age=0');
    const afterSignout = await fetch(`${baseUrl}/api/auth/session`, { headers: { cookie } });
    expect(await afterSignout.json()).toEqual({ user: null });

    const signin = await fetch(`${baseUrl}/api/auth/signin`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'test@example.com', password: 'a-long-test-password' }) });
    expect(signin.status).toBe(200);
    expect(signin.headers.get('set-cookie')).toContain('HttpOnly');
  });

  it('rejects invalid credentials and duplicate email registration', async () => {
    const signup = () => fetch(`${baseUrl}/api/auth/signup`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Rutvi', email: 'test@example.com', password: 'a-long-test-password' }) });
    expect((await signup()).status).toBe(201);
    expect((await signup()).status).toBe(409);
    const invalid = await fetch(`${baseUrl}/api/auth/signin`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'test@example.com', password: 'incorrect-password' }) });
    expect(invalid.status).toBe(401);
  });
});
