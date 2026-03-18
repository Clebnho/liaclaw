'use server'

import { prisma } from '@/lib/prisma'
import { getAuthenticatedUser } from '@/lib/auth-utils'

export async function getDashboardStats() {
    const user = await getAuthenticatedUser()
    if (!user) return null

    const isMaster = user.role === 'MASTER_ADMIN'

    // Stats para Master Admin
    if (isMaster) {
        const [agenciesCount, agentsCount, auditLogs] = await Promise.all([
            prisma.agency.count(),
            prisma.agent.count(),
            prisma.auditLog.findMany({
                take: 10,
                orderBy: { timestamp: 'desc' },
                include: { user: true, agency: true }
            })
        ])

        // Mock para msgs/mês e uptime (poderia vir de métricas reais no futuro)
        return {
            isMaster: true,
            agenciesCount,
            agentsCount,
            totalMessages: '---', 
            uptime: '99.9%',
            recentActivity: auditLogs.map((log: any) => ({
                id: log.id,
                user: log.user?.name || 'Sistema',
                action: log.action,
                agency: log.agency?.name || 'Master',
                timestamp: log.timestamp
            }))
        }
    }

    // Stats para Agency Admin
    const [agentsCount, auditLogs, agency, usageLogs] = await Promise.all([
        prisma.agent.count({ where: { agencyId: user.agencyId! } }),
        prisma.auditLog.findMany({
            where: { agencyId: user.agencyId! },
            take: 5,
            orderBy: { timestamp: 'desc' },
            include: { user: true }
        }),
        prisma.agency.findUnique({
            where: { id: user.agencyId! },
            select: { usageCount: true, usageLimit: true, credits: true }
        }),
        prisma.auditLog.findMany({
            where: { 
                agencyId: user.agencyId!,
                action: 'AI_USAGE'
            },
            select: { details: true }
        })
    ])

    const totalTokensUsed = usageLogs.reduce((acc: number, log: any) => acc + (log.details?.totalTokens || 0), 0)
    const activeLearningsCount = await prisma.memory.count({ where: { agencyId: user.agencyId! } })

    return {
        isMaster: false,
        agentsCount,
        usageCount: agency?.usageCount || 0,
        usageLimit: agency?.usageLimit || 1000,
        totalTokens: totalTokensUsed,
        credits: (agency as any)?.credits || 0,
        activeLearnings: activeLearningsCount,
        recentActivity: auditLogs.map((log: any) => ({
            id: log.id,
            user: log.user?.name || 'Usuário',
            action: log.action,
            timestamp: log.timestamp
        }))
    }
}

export async function getAuditLogs() {
    const user = await getAuthenticatedUser()
    if (!user) return []

    const where = user.role === 'MASTER_ADMIN' ? {} : { agencyId: user.agencyId! }

    return await prisma.auditLog.findMany({
        where,
        take: 50,
        orderBy: { timestamp: 'desc' },
        include: { user: true, agency: true }
    })
}

export async function getKnowledgeBase() {
    const user = await getAuthenticatedUser()
    if (!user) return []

    return await prisma.memory.findMany({
        where: { agencyId: user.agencyId! },
        take: 30,
        orderBy: { createdAt: 'desc' }
    })
}

export async function getAgencyPermissions(agencyId: string) {
    const user = await getAuthenticatedUser()
    if (!user || user.role !== 'MASTER_ADMIN') return null

    let permissions = await prisma.agencyPermission.findUnique({
        where: { agencyId }
    })

    // Se não existir, cria default
    if (!permissions) {
        permissions = await prisma.agencyPermission.create({
            data: { agencyId }
        })
    }

    return permissions
}

export async function updateAgencyPermissions(agencyId: string, data: any) {
    const user = await getAuthenticatedUser()
    if (!user || user.role !== 'MASTER_ADMIN') throw new Error('Unauthorized')

    return await prisma.agencyPermission.update({
        where: { agencyId },
        data
    })
}

import axios from 'axios'

export async function createSimulationTask(payload: any) {
    const user = await getAuthenticatedUser()
    if (!user) throw new Error('Unauthorized')

    // 1. Cria a tarefa no banco de dados (Sincronização com Realtime)
    const task = await prisma.task.create({
        data: {
            agentId: 'system-simulator', // ID virtual para simulações
            type: 'SIMULATION',
            payload: payload,
            status: 'PENDING'
        }
    })

    // 2. Envia para a fila do motor Python
    try {
        await axios.post('http://localhost:8000/v1/enqueue', {
            user_id: user.id,
            agency_id: user.agencyId || 'agency-marketing-pro',
            content: `Simulação para ${payload.niche} com orçamento de ${payload.budget}`,
            task_id: task.id
        })
        
        return { taskId: task.id }
    } catch (error) {
        console.error('[❌ Queue Error]', error)
        await prisma.task.update({
            where: { id: task.id },
            data: { status: 'FAILED', error: 'Erro ao conectar com a fila de processamento.' }
        })
        throw error
    }
}

export async function getTaskStatus(taskId: string) {
    return await prisma.task.findUnique({
        where: { id: taskId },
        select: { status: true, result: true, error: true }
    })
}

export async function getAgencyConfig() {
    const user = await getAuthenticatedUser()
    if (!user || !user.agencyId) return null

    return await prisma.agency.findUnique({
        where: { id: user.agencyId },
        select: { 
            manusAiKey: true, 
            apifyKey: true, 
            apifyUserId: true,
            usageLimit: true,
            credits: true
        }
    })
}

export async function updateAgencyConfig(data: any) {
    const user = await getAuthenticatedUser()
    if (!user || (!user.agencyId && user.role !== 'MASTER_ADMIN')) throw new Error('Unauthorized')

    const targetAgencyId = user.agencyId || data.agencyId
    if (!targetAgencyId) throw new Error('Missing Agency ID')

    return await prisma.agency.update({
        where: { id: targetAgencyId },
        data: {
            manusAiKey: data.manusAiKey,
            apifyKey: data.apifyKey,
            apifyUserId: data.apifyUserId
        }
    })
}
