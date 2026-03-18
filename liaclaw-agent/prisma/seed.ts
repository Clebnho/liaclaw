import { PrismaClient, Role } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Seeding database...')

    // 1. Create Master Admin
    const masterAdmin = await prisma.user.upsert({
        where: { email: 'clebnho@gmail.com' },
        update: {},
        create: {
            email: 'clebnho@gmail.com',
            name: 'Cleber',
            role: Role.MASTER_ADMIN,
        },
    })
    console.log('✅ Master Admin created:', masterAdmin.email)

    // 2. Create a Sample Agency
    const agency = await prisma.agency.upsert({
        where: { slug: 'liaclaw-pro' },
        update: {},
        create: {
            name: 'LIA CLAW Pro',
            slug: 'liaclaw-pro',
        },
    })
    console.log('✅ Sample Agency created:', agency.name)

    // 3. Create Agency Admin
    const agencyAdmin = await prisma.user.upsert({
        where: { email: 'agency@example.com' },
        update: {},
        create: {
            email: 'agency@example.com',
            name: 'Agency Manager',
            role: Role.AGENCY_ADMIN,
            agencyId: agency.id,
        },
    })
    console.log('✅ Agency Admin created:', agencyAdmin.email)

    // 4. Create Sample AI Providers
    const providers = [
        { name: 'Groq Cloud', type: 'GROQ', model: 'llama-3.3-70b' },
        { name: 'OpenAI Enterprise', type: 'OPENAI', model: 'gpt-4o' },
        { name: 'Claude Anthropic', type: 'CLAUDE', model: 'claude-3-opus' },
    ]

    for (const p of providers) {
        await prisma.aIProvider.upsert({
            where: { id: p.name.toLowerCase().replace(' ', '-') },
            update: {},
            create: {
                id: p.name.toLowerCase().replace(' ', '-'),
                name: p.name,
                type: p.type as any,
                model: p.model,
                apiKey: 'sk_test_placeholder',
            },
        })
    }
    console.log('✅ AI Providers seeded')

    // 5. Create Sample Agents
    const groqProvider = await prisma.aIProvider.findFirst({ where: { type: 'GROQ' } })
    const openaiProvider = await prisma.aIProvider.findFirst({ where: { type: 'OPENAI' } })

    if (groqProvider && openaiProvider) {
        await prisma.agent.upsert({
            where: { id: 'agent-sophia' },
            update: {},
            create: {
                id: 'agent-sophia',
                name: 'Sophia',
                role: 'Vendas & Atendimento',
                prompt: 'Você é Sophia, uma especialista em vendas da LIA CLAW. Seja cordial, técnica e persuasiva.',
                agencyId: agency.id,
                aiProviderId: groqProvider.id,
            },
        })

        await prisma.agent.upsert({
            where: { id: 'agent-lia-ai' },
            update: {},
            create: {
                id: 'agent-lia-ai',
                name: 'Lia AI',
                role: 'Suporte Técnico',
                prompt: 'Você é Lia AI, focada em resolver problemas técnicos com clareza e eficiência.',
                agencyId: agency.id,
                aiProviderId: openaiProvider.id,
            },
        })
        console.log('✅ Sample Agents seeded')
    }

    console.log('✨ Seed complete!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
