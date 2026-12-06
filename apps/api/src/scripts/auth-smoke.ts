import { randomBytes, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

if (process.env.AUTH_SMOKE_CONFIRM !== 'CREATE_AND_DELETE_TEST_ACCOUNT') {
  throw new Error('Set AUTH_SMOKE_CONFIRM=CREATE_AND_DELETE_TEST_ACCOUNT to run this disposable-account check.');
}

process.env.NODE_ENV = 'test';
const [{ app }, { prisma }] = await Promise.all([import('../index.js'), import('../db/client.js')]);
const server = createServer(app);
let userId: string | undefined;
let email = '';

try {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  const origin = `http://127.0.0.1:${address.port}`;
  email = `auth-check-${randomUUID()}@example.invalid`;
  const password = randomBytes(24).toString('base64url');
  const signup = await fetch(`${origin}/api/auth/signup`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Disposable auth check', email, password }) });
  if (signup.status !== 201) throw new Error(`Sign-up failed with HTTP ${signup.status}.`);
  const signupBody = await signup.json() as { user: { id: string; email: string } };
  userId = signupBody.user.id;
  const cookie = signup.headers.get('set-cookie')?.split(';')[0];
  if (!cookie || !signup.headers.get('set-cookie')?.includes('HttpOnly')) throw new Error('Sign-up did not set an HTTP-only session cookie.');
  const session = await fetch(`${origin}/api/auth/session`, { headers: { cookie } });
  if ((await session.json() as { user?: { email?: string } }).user?.email !== email) throw new Error('Session restoration failed after sign-up.');
  const workspaces = await fetch(`${origin}/api/workspaces`, { headers: { cookie } });
  if (workspaces.status !== 200 || (await workspaces.json() as { workspaces: unknown[] }).workspaces.length !== 1) throw new Error('The new account did not receive its starter workspace.');
  const signout = await fetch(`${origin}/api/auth/signout`, { method: 'POST', headers: { cookie } });
  if (signout.status !== 204) throw new Error('Sign-out did not revoke the session.');
  const afterSignout = await fetch(`${origin}/api/auth/session`, { headers: { cookie } });
  if ((await afterSignout.json() as { user: unknown }).user !== null) throw new Error('A signed-out session remained valid.');
  const signin = await fetch(`${origin}/api/auth/signin`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (signin.status !== 200 || !signin.headers.get('set-cookie')?.includes('HttpOnly')) throw new Error(`Sign-in failed with HTTP ${signin.status}.`);
  console.log('Auth smoke passed: sign-up, secure session, session restore, starter workspace, sign-out, and sign-in.');
} finally {
  if (userId) await prisma.user.deleteMany({ where: { id: userId, email } });
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await prisma.$disconnect();
}
