'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireAgencyId, requirePermission, getAuthenticatedUser } from '@/lib/auth-utils'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { encrypt } from '@/lib/encryption'

export async function updateAgent(id: string, formData: FormData) {
    const user = await requirePermission('canEditAgents')
    const isMaster = user.role === 'MASTER_ADMIN'

    const name = formData.get('name') as string
    const role = formData.get('role') as string
    const prompt = formData.get('prompt') as string
    const parentAgentId = formData.get('parentAgentId') as string || null
    const aiProviderId = formData.get('aiProviderId') as string
    const fallbackProviderId = formData.get('fallbackProviderId') as string || null
    const isActive = formData.get('isActive') === 'true'

    const providerType = formData.get('providerType') as string
    const providerModel = formData.get('providerModel') as string
    const providerKey = formData.get('providerKey') as string
    const providerUrl = formData.get('providerUrl') as string


    // Verifica existência e acesso
    const existingAgent = await prisma.agent.findFirst({
        where: { 
            id,
            ...(isMaster ? {} : { agencyId: user.agencyId! })
        }
    })

    if (!existingAgent) throw new Error('Agente não encontrado ou acesso negado.')

    // 2. Atualizar ou Criar Provider vinculado
    let finalProviderId = existingAgent.aiProviderId
    if (providerType && providerModel) {
        if (existingAgent.aiProviderId) {
             await prisma.aIProvider.update({
                 where: { id: existingAgent.aiProviderId },
                 data: {
                     type: providerType as any,
                     model: providerModel,
                     baseUrl: providerUrl || null,
                     ...(providerKey ? { apiKey: encrypt(providerKey) } : {})
                 }
             })
        } else {
             const newProv = await prisma.aIProvider.create({
                 data: {
                     type: providerType as any,
                     name: `${name} - Manual Provider`,
                     model: providerModel,
                     baseUrl: providerUrl || null,
                     apiKey: providerKey ? encrypt(providerKey) : ''
                 }
             })
             finalProviderId = newProv.id
        }
    }


    const agent = await prisma.agent.update({
        where: { id },
        data: {
            name,
            role,
            prompt,
            parentAgent: parentAgentId ? { connect: { id: parentAgentId } } : { disconnect: true },
            aiProvider: finalProviderId ? { connect: { id: finalProviderId } } : undefined,
            fallbackProvider: fallbackProviderId ? { connect: { id: fallbackProviderId } } : { disconnect: true },
            isActive
        },

    })

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: user.id,
            agencyId: agent.agencyId,
            action: 'UPDATE_AGENT',
            resource: 'Agent',
            resourceId: agent.id,
            details: { name, role }
        }
    })

    revalidatePath('/agents')
    revalidatePath(`/agents/${id}`)
    revalidatePath('/admin/agencies')
}

export async function createAgent(formData: FormData) {
    const user = await requirePermission('canCreateAgents')
    const queryAgencyId = formData.get('agencyId') as string
    const targetAgencyId = (user.role === 'MASTER_ADMIN' && queryAgencyId) ? queryAgencyId : user.agencyId!

    const name = formData.get('name') as string
    const role = formData.get('role') as string
    const prompt = formData.get('prompt') as string
    const aiProviderId = formData.get('aiProviderId') as string
    const fallbackProviderId = formData.get('fallbackProviderId') as string || null

    const agent = await prisma.agent.create({
        data: {
            name,
            role,
            prompt,
            aiProviderId,
            fallbackProviderId,
            agencyId: targetAgencyId,
        },
    })

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: user.id,
            agencyId: targetAgencyId,
            action: 'CREATE_AGENT',
            resource: 'Agent',
            resourceId: agent.id
        }
    })

    revalidatePath('/agents')
    return agent
}

export async function getAIProviders() {
    return await prisma.aIProvider.findMany()
}

export async function updateAgentProvider(
    agentId: string,
    config: { type: string; model: string; apiKey?: string; baseUrl?: string }
) {

    const user = await requirePermission('canEditAgents')
    const isMaster = user.role === 'MASTER_ADMIN'

    const { type, model, apiKey, baseUrl } = config


    const SYSTEM_KEYS: Record<string, string> = {
        GROQ: process.env.GROQ_API_KEY || '',
    }

    const resolvedKey = SYSTEM_KEYS[type] || apiKey || ''

    const labelMap: Record<string, string> = {
        GROQ: 'Groq (Sistema)',
        OPENAI: 'OpenAI',
        CLAUDE: 'Anthropic Claude',
        DEEPSEEK: 'DeepSeek',
    }

    const agent = await prisma.agent.findFirst({
        where: { 
            id: agentId, 
            ...(isMaster ? {} : { agencyId: user.agencyId! }) 
        },
        include: { aiProvider: true },
    })

    if (!agent) throw new Error('Agente não encontrado ou acesso negado.')

    if (agent?.aiProvider?.type === type) {
        await prisma.aIProvider.update({
            where: { id: agent.aiProviderId },
            data: {
                model,
                baseUrl: baseUrl || null,
                ...(resolvedKey ? { apiKey: encrypt(resolvedKey) } : {}),
            },
        })

    } else {
        const newProvider = await prisma.aIProvider.create({
            data: {
                type: type as any,
                name: labelMap[type] || type,
                model,
                apiKey: encrypt(resolvedKey),
                baseUrl: baseUrl || null
            },
        })

        await prisma.agent.update({
            where: { id: agentId },
            data: { aiProviderId: newProvider.id },
        })
    }

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: user.id,
            agencyId: agent.agencyId,
            action: 'UPDATE_AGENT_PROVIDER',
            resource: 'Agent',
            resourceId: agentId,
            details: { providerType: type, model }
        }
    })

    revalidatePath(`/agents/${agentId}`)
    revalidatePath('/agents')
}

export async function getAgencies() {
    const user = await getAuthenticatedUser()
    if (user?.role !== 'MASTER_ADMIN') {
        throw new Error('Acesso negado: Apenas administradores master podem listar agências.')
    }
    return await prisma.agency.findMany()
}

export async function createChatTask(agentId: string, text: string) {
    const user = await getAuthenticatedUser()
    if (!user) throw new Error('Não autenticado')
    
    const isMaster = user.role === 'MASTER_ADMIN'
    
    const agent = await prisma.agent.findFirst({
        where: { 
            id: agentId,
            ...(isMaster ? {} : { agencyId: user.agencyId! })
        }
    })
    
    if (!agent) throw new Error('Acesso negado ao agente.')

    const { data, error } = await supabaseAdmin
        .from('Task')
        .insert([{
            agentId,
            agencyId: agent.agencyId,
            type: 'CHAT',
            payload: { text },
            status: 'PENDING'
        }])
        .select()
        .single()

    if (error) {
        console.error('[❌ Error saving task to Supabase]', error.message)
        throw new Error('Falha ao salvar tarefa remota.')
    }
    return data
}

export async function getTaskStatus(taskId: string) {
    const user = await getAuthenticatedUser()
    if (!user) throw new Error('Não autenticado')

    const { data, error } = await supabaseAdmin
        .from('Task')
        .select('*')
        .eq('id', taskId)
        .single()

    if (error) return null
    
    // Verifica isolamento se não for master
    if (user.role !== 'MASTER_ADMIN' && data.agencyId !== user.agencyId) {
        return null
    }

    return data
}

export async function toggleAgentResource(
    agentId: string, 
    resourceId: string, 
    type: 'tool' | 'skill' | 'plugin',
    enable: boolean
) {
    const user = await requirePermission('canEditAgents')
    const isMaster = user.role === 'MASTER_ADMIN'

    const agentCheck = await prisma.agent.findFirst({
        where: { 
            id: agentId,
            ...(isMaster ? {} : { agencyId: user.agencyId! })
        }
    })
    if (!agentCheck) throw new Error('Acesso negado ao agente.')

    const connect = enable ? { connect: { id: resourceId } } : { disconnect: { id: resourceId } }

    if (type === 'tool') {
        await prisma.agent.update({ where: { id: agentId }, data: { tools: connect } })
    } else if (type === 'skill') {
        await prisma.agent.update({ where: { id: agentId }, data: { skills: connect } })
    } else if (type === 'plugin') {
        await prisma.agent.update({ where: { id: agentId }, data: { plugins: connect } })
    }

    revalidatePath(`/agents/${agentId}`)
}

export async function getAgents() {
    const agencyId = await requireAgencyId()
    return await prisma.agent.findMany({
        where: { agencyId },
        include: { aiProvider: true }
    })
}

export async function deleteAgent(id: string) {
    const user = await requirePermission('canDeleteAgents')
    const isMaster = user.role === 'MASTER_ADMIN'

    const agent = await prisma.agent.findFirst({
        where: { 
            id,
            ...(isMaster ? {} : { agencyId: user.agencyId! })
        }
    })

    if (!agent) throw new Error('Agente não encontrado ou acesso negado.')

    await prisma.agent.delete({ where: { id } })

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: user.id,
            agencyId: agent.agencyId,
            action: 'DELETE_AGENT',
            resource: 'Agent',
            resourceId: id
        }
    })

    revalidatePath('/agents')
}
