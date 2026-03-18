'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireAgencyId, requirePermission } from '@/lib/auth-utils'

export async function getChannels() {
    const agencyId = await requireAgencyId()
    return await prisma.channel.findMany({
        where: { agencyId },
        include: { agent: true }
    })
}

export async function connectTelegram(agentId: string, botToken: string, name: string) {
    const user = await requirePermission('canConnectChannels')
    const agencyId = user.agencyId!

    const channel = await prisma.channel.create({
        data: {
            name,
            type: 'TELEGRAM',
            config: { botToken, agentId },
            agencyId,
            agentId,
            isActive: true
        }
    })

    await prisma.auditLog.create({
        data: {
            userId: user.id,
            agencyId,
            action: 'CONNECT_CHANNEL_TELEGRAM',
            resource: 'Channel',
            resourceId: channel.id,
            details: { name, agentId }
        }
    })

    revalidatePath('/channels')
    return channel
}

export async function updateChannel(channelId: string, data: any) {
    const user = await requirePermission('canEditChannels')
    const agencyId = user.agencyId!

    const channel = await prisma.channel.update({
        where: { id: channelId, agencyId },
        data
    })

    revalidatePath('/channels')
    return channel
}

export async function deleteChannel(channelId: string) {
    const user = await requirePermission('canDeleteChannels')
    const agencyId = user.agencyId!

    await prisma.channel.delete({
        where: { id: channelId, agencyId }
    })

    revalidatePath('/channels')
}
