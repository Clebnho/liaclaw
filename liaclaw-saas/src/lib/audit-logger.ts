import { prisma } from './prisma'

export async function logAudit({
    userId,
    agencyId,
    action,
    resource,
    resourceId,
    details
}: {
    userId?: string
    agencyId?: string
    action: string
    resource: string
    resourceId?: string
    details?: any
}) {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                agencyId,
                action,
                resource,
                resourceId,
                details: details ? JSON.parse(JSON.stringify(details)) : undefined
            }
        })
    } catch (error) {
        console.error('[AUDIT_LOG_ERROR]', error)
    }
}
