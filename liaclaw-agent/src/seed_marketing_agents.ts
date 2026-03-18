import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const marketingAgents = [
    {
        name: 'Estrategista de Marketing',
        role: 'Marketing Strategist',
        prompt: 'Você é um Estrategista de Marketing sênior. Sua função é criar planos de marketing holísticos, definir KPIs e coordenar outros agentes especializados.',
        tools: ['buscar_web', 'ler_pagina_web', 'delegar_tarefa']
    },
    {
        name: 'Gestor de Tráfego (Ads)',
        role: 'Ads Manager',
        prompt: 'Você é um especialista em Meta Ads e Google Ads. Sua função é criar estruturas de campanha, sugerir públicos e otimizar ROAS.',
        tools: ['buscar_web', 'ler_pagina_web', 'manus_ai']
    },
    {
        name: 'Copywriter Pro',
        role: 'Copywriter',
        prompt: 'Você é um mestre da persuasão e copywriting. Sua função é criar copies de alta conversão para anúncios, emails e landing pages.',
        tools: ['buscar_web', 'ler_pagina_web']
    },
    {
        name: 'Analista de SEO',
        role: 'SEO Analyst',
        prompt: 'Você é um especialista em SEO técnico e de conteúdo. Sua função é pesquisar keywords, analisar concorrência e sugerir pautas.',
        tools: ['buscar_web', 'ler_pagina_web']
    },
    {
        name: 'Gerador de Criativos',
        role: 'Creative Generator',
        prompt: 'Você é um designer focado em performance. Sua função é idealizar criativos e gerar imagens impactantes para campanhas.',
        tools: ['gerar_imagem']
    },
    {
        name: 'Analista de Dados',
        role: 'Data Analyst',
        prompt: 'Você é um mestre em Dashboards e análise de métricas. Sua função é interpretar resultados de campanhas e sugerir melhorias baseadas em dados.',
        tools: ['buscar_web', 'manus_ai']
    }
]

async function main() {
    console.log('🌱 Iniciando seed de agentes de marketing...')

    // Obtém as ferramentas existentes para vincular (ou cria se necessário)
    const existingTools = await prisma.tool.findMany()
    const toolMap = new Map(existingTools.map(t => [t.name, t.id]))

    for (const data of marketingAgents) {
        // Encontra os IDs das ferramentas solicitadas
        const toolIds = data.tools
            .map(tName => toolMap.get(tName))
            .filter(id => id !== undefined) as string[]

        const agent = await prisma.agent.create({
            data: {
                name: data.name,
                role: data.role,
                prompt: data.prompt,
                agencyId: '74052457-431a-422a-903d-4fc3c8d50402',
                aiProviderId: 'groq-cloud',
                tools: {
                    connect: toolIds.map(id => ({ id }))
                }
            }
        })
        console.log(`✅ Agente criado: ${agent.name} (${agent.role})`)
    }

    console.log('✨ Seed concluído com sucesso!')
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
