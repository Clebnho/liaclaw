'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireAgencyId, requirePermission } from '@/lib/auth-utils'

export async function getAgencyUsers() {
    const agencyId = await requireAgencyId()
    return await prisma.user.findMany({
        where: { agencyId },
        orderBy: { createdAt: 'desc' }
    })
}

export async function updateUserRole(userId: string, role: any) {
    const requester = await requirePermission('canEditUsers')
    const agencyId = requester.agencyId!

    const user = await prisma.user.update({
        where: { id: userId, agencyId },
        data: { role }
    })

    // AUDITORIA
    await (prisma as any).auditLog.create({
        data: {
            userId: requester.id,
            agencyId,
            action: 'UPDATE_USER_ROLE',
            resource: 'User',
            resourceId: user.id,
            details: { role }
        }
    })

    revalidatePath('/users')
}
