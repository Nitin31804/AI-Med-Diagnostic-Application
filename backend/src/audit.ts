import type { Request } from 'express'
import { prisma } from './db'

export async function logAudit(
  req: Request,
  userId: string,
  action: string,
  resource: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        resource,
        metadata: metadata ? JSON.stringify(metadata) : null,
        ipAddress: req.ip || null,
      },
    })
  } catch (e) {
    console.warn('[audit] failed to record event:', e instanceof Error ? e.message : 'unknown')
  }
}
