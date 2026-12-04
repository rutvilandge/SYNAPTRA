import type { NextFunction, Request, Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { prisma } from '../db/client.js';

export function routeParam(request: Request, name: string): string {
  const value = request.params[name];
  return typeof value === 'string' ? value : Array.isArray(value) ? value[0] ?? '' : '';
}

// Express has no built-in user property; augment its request type for verified sessions.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { user?: { id: string; email?: string; name?: string } }
  }
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

export async function requireAuth(request: Request, response: Response, next: NextFunction) {
  const baseUrl = env.NEON_AUTH_BASE_URL;
  if (!baseUrl) return response.status(503).json({ error: { code: 'AUTH_NOT_CONFIGURED', message: 'Workspace authentication is not configured yet.' } });
  const authorization = request.header('authorization');
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token) return response.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue.' } });
  try {
    const issuer = new URL(baseUrl).origin;
    jwks ??= createRemoteJWKSet(new URL(`${baseUrl.replace(/\/$/, '')}/.well-known/jwks.json`), { timeoutDuration: 5_000, cooldownDuration: 30_000, cacheMaxAge: 300_000 });
    const { payload } = await jwtVerify(token, jwks, { algorithms: ['EdDSA'], issuer, audience: issuer });
    const id = typeof payload.sub === 'string' ? payload.sub : typeof payload.id === 'string' ? payload.id : '';
    if (!id || payload.banned === true) return response.status(401).json({ error: { code: 'INVALID_SESSION', message: 'Your session is invalid or expired.' } });
    const email = typeof payload.email === 'string' ? payload.email : undefined;
    const name = typeof payload.name === 'string' ? payload.name : undefined;
    await prisma.user.upsert({
      where: { id },
      create: { id, ...(email ? { email } : {}), ...(name ? { displayName: name } : {}) },
      update: { ...(email ? { email } : {}), ...(name ? { displayName: name } : {}) },
    });
    request.user = { id, ...(email ? { email } : {}), ...(name ? { name } : {}) };
    return next();
  } catch {
    return response.status(401).json({ error: { code: 'INVALID_SESSION', message: 'Your session is invalid or expired.' } });
  }
}

export async function requireWorkspaceMember(request: Request, response: Response, next: NextFunction) {
  const workspaceId = routeParam(request, 'workspaceId') || request.header('x-workspace-id');
  if (!workspaceId || !request.user) return response.status(400).json({ error: { code: 'WORKSPACE_REQUIRED', message: 'Select a workspace first.' } });
  const membership = await prisma.workspaceMembership.findUnique({ where: { workspaceId_userId: { workspaceId, userId: request.user.id } } }).catch(next);
  if (!membership) return response.status(404).json({ error: { code: 'WORKSPACE_NOT_FOUND', message: 'Workspace not found.' } });
  response.locals.workspaceId = workspaceId;
  response.locals.workspaceRole = membership.role;
  return next();
}
