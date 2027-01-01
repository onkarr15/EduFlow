import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

/**
 * Records security-sensitive actions in PostgreSQL without storing secrets.
 */
export async function recordAuditLog(params: {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        metadata: params.metadata,
      },
    });
  } catch {
    // Audit logging must never crash user-facing requests
  }
}
