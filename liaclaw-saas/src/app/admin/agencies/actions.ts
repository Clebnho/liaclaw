'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireMasterAdmin } from '@/lib/auth-utils'
import { cloneEliteSystemForAgency } from '@/lib/agency-setup'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { Role } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'
import axios from 'axios'
import * as cheerio from 'cheerio';

/**
 * Faz um scan leve no site da agência para identificar nicho e tom de voz.
 * Usado no Passo 1 do Wizard v3.0.
 */
export async function processAgencyDiscovery(brandName: string, url: string) {
    await requireMasterAdmin()
    
    try {
        const targetUrl = url.startsWith('http') ? url : `https://${url.replace('@', 'instagram.com/')}`
        const response = await axios.get(targetUrl, { timeout: 5000, headers: { 'User-Agent': 'LiaClawBot/3.0' } })
        const $ = cheerio.load(response.data)
        
        const description = $('meta[name="description"]').attr('content') || $('title').text() || ''
        
        // Simulação de nicho baseada em palavras-chave (Pode ser expandida com LLM local posteriormente)
        let niche = 'Serviços Gerais'
        if (description.toLowerCase().includes('imóveis') || description.toLowerCase().includes('casa')) niche = 'Imobiliário'
        if (description.toLowerCase().includes('fitness') || description.toLowerCase().includes('treino')) niche = 'Saúde & Fitness'
        if (description.toLowerCase().includes('advogado') || description.toLowerCase().includes('jurídico')) niche = 'Jurídico'

        return {
            success: true,
            brandName,
            niche,
            detectedContext: description.substring(0, 200),
            suggestedPrompt: `Você é o assistente virtual da ${brandName}, especialista no nicho de ${niche}. Seu tom deve ser profissional e focado em converter leads.`
        }
    } catch (error) {
        console.error('[Scan Error]', error)
        return {
            success: false,
            brandName,
            niche: 'Não detectado',
            suggestedPrompt: `Você é o assistente virtual da ${brandName}. Atue de forma profissional.`
        }
    }
}


export async function getAgenciesWithResources() {
    await requireMasterAdmin()
    return await prisma.agency.findMany({
        include: {
            allowedTools: true,
            allowedPlugins: true,
            agencySkills: {
                include: { skill: true, activeVersion: true }
            },
            permissions: true,
            users: {
                where: { role: Role.AGENCY_ADMIN }
            },
            agents: {
              include: {
                subAgents: {
                  include: {
                    skills: true
                  }
                }
              }
            },
            _count: {
                select: { agents: true }
            }
        }
    })
}

export async function getAllResources() {
    await requireMasterAdmin()
    const [tools, skills, plugins] = await Promise.all([
        prisma.tool.findMany(),
        prisma.skill.findMany({
            include: { versions: true }
        }),
        prisma.plugin.findMany(),
    ])
    return { tools, skills, plugins }
}

/**
 * Atualiza o teto de permissões de uma agência
 */
export async function updateAgencyPermissions(agencyId: string, permissions: any) {
    const admin = await requireMasterAdmin()
    
    await prisma.agencyPermission.upsert({
        where: { agencyId },
        update: permissions,
        create: {
            agencyId,
            ...permissions
        }
    })

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: admin.id,
            action: 'UPDATE_AGENCY_PERMISSIONS',
            resource: 'AgencyPermission',
            resourceId: agencyId,
            details: permissions
        }
    })

    revalidatePath('/admin/agencies')
}

export async function toggleAgencyResource(
    agencyId: string, 
    resourceId: string, 
    type: 'tool' | 'skill' | 'plugin',
    enable: boolean
) {
    const admin = await requireMasterAdmin()
    const connect = enable ? { connect: { id: resourceId } } : { disconnect: { id: resourceId } }

    if (type === 'tool') {
        await prisma.agency.update({ where: { id: agencyId }, data: { allowedTools: connect } })
    } else if (type === 'plugin') {
        await prisma.agency.update({ where: { id: agencyId }, data: { allowedPlugins: connect } })
    }
    // Para 'skill', como é versionada, exigiria escolher a versão ativa.
    // Implementação simplificada mantendo compatibilidade ou expandindo conforme necessário.

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: admin.id,
            action: `TOGGLE_RESOURCE_${type.toUpperCase()}`,
            resource: 'Agency',
            resourceId: agencyId,
            details: { resourceId, enable }
        }
    })

    revalidatePath('/admin/agencies')
}

export async function updateAgencySaaS(agencyId: string, data: { credits?: number, usageLimit?: number, standardProviderId?: string }) {
    const admin = await requireMasterAdmin()
    await prisma.agency.update({
        where: { id: agencyId },
        data
    })

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: admin.id,
            action: 'UPDATE_AGENCY_SAAS',
            resource: 'Agency',
            resourceId: agencyId,
            details: data
        }
    })

    revalidatePath('/admin/agencies')
}

export async function createAgencyWithAdmin(data: { 
  name: string, 
  slug: string, 
  adminName: string, 
  adminEmail: string, 
  adminPassword?: string,
  permissions?: any,
  initEliteSystem?: boolean,
  mode?: 'economic' | 'premium' | 'custom',
  activeModules?: string[],
  initialContext?: string,
  basePrompt?: string,
  customProvider?: { type: string, model: string, apiKey?: string, baseUrl?: string }
}) {



    const master = await requireMasterAdmin()
    
    // Check if slug already exists to give a better error
    const existing = await prisma.agency.findUnique({ where: { slug: data.slug } })
    if (existing) {
        throw new Error(`O slug "${data.slug}" já está em uso por outra agência. Tente outro nome.`)
    }

    // Check if admin email already exists
    const existingUser = await prisma.user.findUnique({ where: { email: data.adminEmail } })
    if (existingUser) {
        throw new Error(`O email "${data.adminEmail}" já está cadastrado em outra conta.`)
    }

    try {

        // 1. Criar a Agência
        const agency = await prisma.agency.create({
            data: {
                name: data.name,
                slug: data.slug,
            }
        })


    // 1.1 Se houver provider customizado, criar e vincular à agência
    if (data.customProvider) {
        const provider = await prisma.aIProvider.create({
            data: {
                type: data.customProvider.type as any,
                name: `${data.name} - Custom LLM`,
                model: data.customProvider.model,
                apiKey: data.customProvider.apiKey || '',
                baseUrl: data.customProvider.baseUrl || null
            }
        })
        await prisma.agency.update({
            where: { id: agency.id },
            data: { standardProviderId: provider.id }
        })
    }


    // 2. Criar Usuário no Supabase Auth e Prisma
    let password = data.adminPassword || 'LiaclawPro2026!'
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: data.adminEmail,
        password: password,
        email_confirm: true,
        user_metadata: { name: data.adminName }
    })

    if (authError) throw new Error(`Erro ao criar usuário: ${authError.message}`)

    await prisma.user.create({
        data: {
            id: authUser.user.id,
            email: data.adminEmail,
            name: data.adminName,
            role: Role.AGENCY_ADMIN,
            agencyId: agency.id
        }
    })

    // 3. Inicializar Permissões
    const defaultPermissions = {
        canViewAgents: true,
        canCreateAgents: true,
        canEditAgents: true,
        canDeleteAgents: true,
        canViewSubAgents: true,
        canCreateSubAgents: true,
        canEditSubAgents: true,
        canDeleteSubAgents: true,
        canViewSkills: true,
        canCreateSkills: true,
        canEditSkills: true,
        canDeleteSkills: true,
        canViewTools: true,
        canActivateTools: true,
        canCreateTools: true,
        canDeleteTools: true,
        canViewChannels: true,
        canConnectChannels: true,
        canEditChannels: true,
        canDeleteChannels: true,
        canViewUsers: true,
        canCreateUsers: true,
        canEditUsers: true,
        canDeleteUsers: true,
        ...data.permissions
    }

    await prisma.agencyPermission.create({
        data: {
            agencyId: agency.id,
            ...defaultPermissions
        }
    })

    // 4. Clonar Sistema Elite de Agentes se solicitado
    if (data.initEliteSystem) {
        await cloneEliteSystemForAgency(agency.id, {
            mode: data.mode as any,
            activeModules: data.activeModules,
            initialContext: data.initialContext,
            basePrompt: data.basePrompt
        })
    }




    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: master.id,
            action: 'CREATE_AGENCY_FULL',
            resource: 'Agency',
            resourceId: agency.id,
            details: { name: data.name, adminEmail: data.adminEmail }
        }
    })

    revalidatePath('/admin/agencies')
    return agency

  } catch (error: any) {
    console.error('[🚨 Create Agency Error]:', error)
    throw new Error(error.message || 'Falha ao criar agência e administrador.')
  }
}


export async function deleteAgency(agencyId: string) {
    const admin = await requireMasterAdmin()
    
    await prisma.agency.delete({ where: { id: agencyId } })

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: admin.id,
            action: 'DELETE_AGENCY',
            resource: 'Agency',
            resourceId: agencyId
        }
    })

    revalidatePath('/admin/agencies')
}

export async function updateAgencyAdmin(userId: string, data: { name?: string, email?: string, password?: string }) {
    const master = await requireMasterAdmin()
    
    // Atualiza no Prisma
    await prisma.user.update({
        where: { id: userId },
        data: {
            name: data.name,
            email: data.email
        }
    })

    // Atualiza no Supabase Auth
    const authData: any = {}
    if (data.password) authData.password = data.password
    if (data.email) authData.email = data.email

    if (Object.keys(authData).length > 0) {
        const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, authData)
        if (error) throw new Error(`Erro no servidor de autenticação: ${error.message}`)
    }

    // AUDITORIA
    await prisma.auditLog.create({
        data: {
            userId: master.id,
            action: 'UPDATE_AGENCY_ADMIN_DATA',
            resource: 'User',
            resourceId: userId,
            details: { name: data.name, email: data.email, passwordChanged: !!data.password }
        }
    })

    revalidatePath('/admin/agencies')
}

