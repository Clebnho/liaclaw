import { prisma } from '@/lib/prisma'

export async function createAuditLog(params: {
    userId?: string;
    agencyId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: any;
}) {
    try {
        return await (prisma as any).auditLog.create({
            data: {
                userId: params.userId,
                agencyId: params.agencyId,
                action: params.action,
                resource: params.resource,
                resourceId: params.resourceId,
                details: params.details || {},
            }
        });
    } catch (error) {
        console.error('[❌ AuditLog] Falha ao registrar log:', error);
        return null;
    }
}
