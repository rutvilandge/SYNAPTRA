import { createHash, randomBytes, randomUUID, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config/env.js';
import { prisma } from '../db/client.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();
const authAttemptLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });
const credentialInput = z.object({ email: z.string().trim().email().max(254), password: z.string().min(8).max(128) });
const signupInput = credentialInput.extend({ name: z.string().trim().min(1).max(100) });

function normalizeEmail(email: string) { return email.trim().toLowerCase(); }
function tokenHash(token: string) { return createHash('sha256').update(token).digest('hex'); }
function deriveKey(password: string, salt: Buffer, length: number) {
  return new Promise<Buffer>((resolve, reject) => {
    nodeScrypt(password, salt, length, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key));
  });
}
function setSessionCookie(response: import('express').Response, token: string) {
  const maxAge = env.SESSION_TTL_DAYS * 24 * 60 * 60;
  response.setHeader('Set-Cookie', `synaptra_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${env.NODE_ENV === 'production' ? '; Secure' : ''}`);
}
function clearSessionCookie(response: import('express').Response) {
  response.setHeader('Set-Cookie', 'synaptra_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + (env.NODE_ENV === 'production' ? '; Secure' : ''));
}
function publicUser(user: { id: string; email: string | null; displayName: string | null }) {
  return { id: user.id, email: user.email ?? '', name: user.displayName ?? '' };
}
async function createSession(userId: string, response: import('express').Response) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await prisma.authSession.create({ data: { userId, tokenHash: tokenHash(token), expiresAt } });
  setSessionCookie(response, token);
}
async function passwordHash(password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, 64);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}
async function verifyPassword(password: string, encoded: string) {
  const [scheme, saltText, keyText] = encoded.split('$');
  if (scheme !== 'scrypt' || !saltText || !keyText) return false;
  try {
    const salt = Buffer.from(saltText, 'base64url');
    const expected = Buffer.from(keyText, 'base64url');
    const actual = await deriveKey(password, salt, expected.length);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
function sessionToken(request: import('express').Request) {
  const cookie = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('synaptra_session='));
  if (!cookie) return '';
  try { return decodeURIComponent(cookie.slice('synaptra_session='.length)); } catch { return ''; }
}

authRouter.get('/session', async (request, response, next) => {
  try {
    const token = sessionToken(request);
    if (!token) return response.json({ user: null });
    const session = await prisma.authSession.findFirst({ where: { tokenHash: tokenHash(token), expiresAt: { gt: new Date() } }, include: { user: true } });
    return response.json({ user: session ? publicUser(session.user) : null });
  } catch (error) { return next(error); }
});

authRouter.post('/signup', authAttemptLimit, async (request, response, next) => {
  const parsed = signupInput.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_SIGNUP', message: parsed.error.issues[0]?.message ?? 'Check the sign-up details.' } });
  try {
    const email = normalizeEmail(parsed.data.email);
    const hash = await passwordHash(parsed.data.password);
    const name = parsed.data.name;
    // Prisma nested writes are atomic and work with Neon’s serverless adapter,
    // which cannot start an interactive transaction through the pooled URL.
    const user = await prisma.user.create({ data: {
      id: randomUUID(), email, displayName: name, passwordHash: hash,
      memberships: { create: { role: 'owner', workspace: { create: {
        name: `${name.slice(0, 72)}'s workspace`,
        activityLogs: { create: { action: 'workspace.created' } },
      } } } },
    } });
    await createSession(user.id, response);
    return response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return response.status(409).json({ error: { code: 'ACCOUNT_EXISTS', message: 'An account with this email already exists.' } });
    }
    return next(error);
  }
});

authRouter.post('/signin', authAttemptLimit, async (request, response, next) => {
  const parsed = credentialInput.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Enter a valid email and password.' } });
  try {
    const user = await prisma.user.findUnique({ where: { email: normalizeEmail(parsed.data.email) } });
    if (!user?.passwordHash || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return response.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' } });
    }
    await createSession(user.id, response);
    return response.json({ user: publicUser(user) });
  } catch (error) { return next(error); }
});

authRouter.post('/signout', async (request, response, next) => {
  try {
    const token = sessionToken(request);
    if (token) await prisma.authSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
    clearSessionCookie(response);
    return response.status(204).end();
  } catch (error) { return next(error); }
});

authRouter.patch('/profile', requireAuth, async (request, response, next) => {
  const parsed = z.object({ name: z.string().trim().min(1).max(100) }).safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_PROFILE', message: 'Enter a name between 1 and 100 characters.' } });
  try {
    const user = await prisma.user.update({ where: { id: request.user!.id }, data: { displayName: parsed.data.name } });
    return response.json({ user: publicUser(user) });
  } catch (error) { return next(error); }
});
