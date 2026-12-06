import { createHash } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/client.js';

export function routeParam(request: Request, name: string): string {
  const value = request.params[name];
  return typeof value === 'string' ? value : Array.isArray(value) ? value[0] ?? '' : '';
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { user?: { id: string; email?: string; name?: string } }
  }
}

function readSessionToken(request: Request) {
  const cookie = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('synaptra_session='));
  if (!cookie) return '';
  try { return decodeURIComponent(cookie.slice('synaptra_session='.length)); } catch { return ''; }
}

export async function requireAuth(request: Request, response: Response, next: NextFunction) {
  const token = readSessionToken(request);
  if (!token) return response.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue.' } });
  try {
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const session = await prisma.authSession.findFirst({ where: { tokenHash, expiresAt: { gt: new Date() } }, include: { user: true } });
    if (!session) return response.status(401).json({ error: { code: 'INVALID_SESSION', message: 'Your session has expired. Sign in again.' } });
    request.user = { id: session.user.id, ...(session.user.email ? { email: session.user.email } : {}), ...(session.user.displayName ? { name: session.user.displayName } : {}) };
    return next();
  } catch (error) { return next(error); }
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
