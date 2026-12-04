import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { requireWorkspaceMember } from '../middleware/auth.js';
import { routeParam } from '../middleware/auth.js';

export const workspaceRouter = Router();
const workspaceInput = z.object({ name: z.string().trim().min(1).max(80) });

workspaceRouter.get('/', async (request, response, next) => {
  try {
    const workspaces = await prisma.workspace.findMany({
      where: { memberships: { some: { userId: request.user!.id } } },
      include: { _count: { select: { documents: true, conversations: true } }, memberships: { where: { userId: request.user!.id }, select: { role: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    response.json({ workspaces: workspaces.map(({ memberships, ...workspace }) => ({ ...workspace, role: memberships[0]?.role ?? 'member' })) });
  } catch (error) { next(error); }
});

workspaceRouter.post('/', async (request, response, next) => {
  try {
    const parsed = workspaceInput.safeParse(request.body);
    if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_INPUT', message: parsed.error.issues[0]?.message ?? 'Enter a workspace name.' } });
    const workspace = await prisma.workspace.create({
      data: { name: parsed.data.name, memberships: { create: { userId: request.user!.id, role: 'owner' } } },
    });
    await prisma.activityLog.create({ data: { workspaceId: workspace.id, userId: request.user!.id, action: 'workspace.created' } });
    response.status(201).json({ workspace });
  } catch (error) { next(error); }
});

workspaceRouter.use('/:workspaceId', requireWorkspaceMember);

workspaceRouter.patch('/:workspaceId', async (request, response, next) => {
  try {
    const parsed = workspaceInput.safeParse(request.body);
    if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_INPUT', message: parsed.error.issues[0]?.message ?? 'Enter a workspace name.' } });
    const id = routeParam(request, 'workspaceId');
    const membership = await prisma.workspaceMembership.findUnique({ where: { workspaceId_userId: { workspaceId: id, userId: request.user!.id } } });
    if (!membership || membership.role !== 'owner') return response.status(404).json({ error: { code: 'WORKSPACE_NOT_FOUND', message: 'Workspace not found.' } });
    const workspace = await prisma.workspace.update({ where: { id }, data: { name: parsed.data.name } });
    response.json({ workspace });
  } catch (error) { next(error); }
});

workspaceRouter.get('/:workspaceId/activity', async (request, response, next) => {
  try {
    const rows = await prisma.activityLog.findMany({ where: { workspaceId: routeParam(request, 'workspaceId') }, orderBy: { createdAt: 'desc' }, take: 50 });
    response.json({ activity: rows });
  } catch (error) { next(error); }
});

workspaceRouter.get('/:workspaceId/overview', async (request, response, next) => {
  try {
    const id = routeParam(request, 'workspaceId');
    const [documents, conversations, activity, evaluations, status] = await Promise.all([
      prisma.document.count({ where: { workspaceId: id } }),
      prisma.conversation.findMany({ where: { workspaceId: id }, orderBy: { updatedAt: 'desc' }, take: 5, include: { _count: { select: { messages: true } } } }),
      prisma.activityLog.findMany({ where: { workspaceId: id }, orderBy: { createdAt: 'desc' }, take: 8 }),
      prisma.evaluationRun.findMany({ where: { dataset: { workspaceId: id }, status: 'completed' }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.document.groupBy({ by: ['status'], where: { workspaceId: id }, _count: { _all: true } }),
    ]);
    response.json({ overview: { documentCount: documents, recentConversations: conversations, recentActivity: activity, recentEvaluations: evaluations, processing: Object.fromEntries(status.map(({ status: documentStatus, _count }) => [documentStatus, _count._all])) } });
  } catch (error) { next(error); }
});

workspaceRouter.get('/:workspaceId/members', async (request, response, next) => {
  try {
    const members = await prisma.workspaceMembership.findMany({ where: { workspaceId: routeParam(request, 'workspaceId') }, select: { role: true, createdAt: true, user: { select: { id: true, email: true, displayName: true } } }, orderBy: { createdAt: 'asc' } });
    response.json({ members });
  } catch (error) { next(error); }
});

workspaceRouter.post('/:workspaceId/members', async (request, response, next) => {
  try {
    const id = routeParam(request, 'workspaceId');
    const membership = await prisma.workspaceMembership.findUnique({ where: { workspaceId_userId: { workspaceId: id, userId: request.user!.id } } });
    if (membership?.role !== 'owner') return response.status(403).json({ error: { code: 'OWNER_REQUIRED', message: 'Only the workspace owner can add members.' } });
    const input = z.object({ email: z.string().trim().email().max(254) }).safeParse(request.body);
    if (!input.success) return response.status(400).json({ error: { code: 'INVALID_EMAIL', message: 'Enter an existing user email address.' } });
    const user = await prisma.user.findUnique({ where: { email: input.data.email.toLowerCase() } });
    if (!user) return response.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'That user must sign in once before they can be added.' } });
    await prisma.workspaceMembership.upsert({ where: { workspaceId_userId: { workspaceId: id, userId: user.id } }, create: { workspaceId: id, userId: user.id, role: 'member' }, update: {} });
    response.status(201).json({ member: { id: user.id, email: user.email, displayName: user.displayName, role: 'member' } });
  } catch (error) { next(error); }
});

workspaceRouter.delete('/:workspaceId/members/:userId', async (request, response, next) => {
  try {
    const workspaceId = routeParam(request, 'workspaceId');
    const userId = routeParam(request, 'userId');
    const membership = await prisma.workspaceMembership.findUnique({ where: { workspaceId_userId: { workspaceId, userId: request.user!.id } } });
    if (membership?.role !== 'owner') return response.status(403).json({ error: { code: 'OWNER_REQUIRED', message: 'Only the workspace owner can remove members.' } });
    if (userId === request.user!.id) return response.status(400).json({ error: { code: 'CANNOT_REMOVE_OWNER', message: 'Transfer workspace ownership before leaving.' } });
    const result = await prisma.workspaceMembership.deleteMany({ where: { workspaceId, userId } });
    if (!result.count) return response.status(404).json({ error: { code: 'MEMBER_NOT_FOUND', message: 'Workspace member not found.' } });
    response.status(204).end();
  } catch (error) { next(error); }
});
