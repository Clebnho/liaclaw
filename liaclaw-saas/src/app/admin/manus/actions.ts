
'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logAudit } from '@/lib/audit-logger'

export async function updateManusAiKey(agencyId: string, manusAiKey: string, userId: string) {
    try {
        // Tenta atualizar por ID, se falhar tenta por Slug
        await prisma.agency.update({
            where: { id: agencyId },
            data: { manusAiKey }
        }).catch(async () => {
            await prisma.agency.update({
                where: { slug: agencyId },
                data: { manusAiKey }
            })
        })

        await logAudit({
            userId,
            agencyId,
            action: 'UPDATE_MANUS_AI_KEY',
            resource: 'Agency',
            resourceId: agencyId,
            details: { hasKey: !!manusAiKey }
        })

        revalidatePath('/admin/manus')
        return { success: true }
    } catch (error: any) {
        console.error('[MANUS_KEY_UPDATE_ERROR]', error)
        return { success: false, error: error.message }
    }
}

export async function getManusAiKey(agencyId: string) {
    try {
        let agency = await prisma.agency.findUnique({
            where: { id: agencyId },
            select: { manusAiKey: true }
        })

        if (!agency) {
            agency = await prisma.agency.findUnique({
                where: { slug: agencyId },
                select: { manusAiKey: true }
            })
        }
        return agency?.manusAiKey
    } catch (error) {
        console.error('[MANUS_KEY_GET_ERROR]', error)
        return null
    }
}
