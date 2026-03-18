'use server'

import { prisma } from '@/lib/prisma'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

// Sincroniza as Agências 
export async function syncAgencies() {
    const local = await prisma.agency.findMany()
    for (const ag of local) {
        await supabaseAdmin.from('Agency').upsert({
            id: ag.id,
            name: ag.name,
            slug: ag.slug,
            logoUrl: ag.logoUrl,
            updatedAt: new Date().toISOString()
        })
    }
    return { count: local.length }
}

// Sincroniza os Provedores de IA
export async function syncProviders() {
    const local = await prisma.aIProvider.findMany()
    for (const p of local) {
        await supabaseAdmin.from('AIProvider').upsert({
            id: p.id,
            type: p.type,
            name: p.name,
            apiKey: p.apiKey,
            model: p.model,
            updatedAt: new Date().toISOString()
        })
    }
    return { count: local.length }
}

// Sincroniza os Agentes (Identidades e Personalidades)
export async function syncAgents() {
    const local = await prisma.agent.findMany()
    for (const ag of local) {
        await supabaseAdmin.from('Agent').upsert({
            id: ag.id,
            name: ag.name,
            role: ag.role,
            prompt: ag.prompt,
            agencyId: ag.agencyId,
            aiProviderId: ag.aiProviderId,
            updatedAt: new Date().toISOString()
        })
    }
    return { count: local.length }
}
