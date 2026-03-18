import { prisma } from './src/lib/prisma'
import { v4 as uuidv4 } from 'uuid'

async function provisionAgencies() {
  console.log('🚀 Iniciando provisionamento individual de Agências...')

  const agencies = await prisma.agency.findMany()
  const provider = await prisma.aIProvider.findFirst({ where: { type: 'GROQ' } })

  if (!provider) {
    console.error('❌ Provedor GROQ não encontrado. Abortando.')
    return
  }

  for (const agency of agencies) {
    console.log(`\n🏢 Processando: ${agency.name}`)

    // 1. Verifica Orquestrador
    const master = await prisma.agent.findFirst({
      where: { agencyId: agency.id, name: { contains: 'Orquestrador', mode: 'insensitive' } }
    })

    let masterId = master?.id

    if (!master) {
      console.log(`   ➕ Criando Orquestrador Master para ${agency.name}...`)
      const newMaster = await prisma.agent.create({
        data: {
          name: `Orquestrador Master (${agency.name})`,
          role: 'Diretor de Marketing e IA',
          prompt: `Você é o Diretor de Marketing da ${agency.name}. Coordene sua equipe de sub-agentes para entregar resultados excepcionais.`,
          agencyId: agency.id,
          aiProviderId: provider.id
        }
      })
      masterId = newMaster.id
      console.log(`   ✅ Orquestrador criado: ${newMaster.id}`)
    } else {
      console.log(`   ✔ Orquestrador já existe.`)
    }

    // 2. Garante Sub-Agentes básicos se não houver
    const subAgentsCount = await prisma.agent.count({ where: { parentAgentId: masterId } })
    
    if (subAgentsCount === 0 && masterId) {
      console.log(`   ➕ Criando equipe básica para o Orquestrador...`)
      
      const subAgentsData = [
        { name: 'Sub-Agente Estratégico', role: 'Planejamento de Campanhas', prompt: 'Foque em ROI e segmentação.' },
        { name: 'Sub-Agente Copywriting', role: 'Redação Criativa', prompt: 'Crie copies persuasivos usando AIDA.' },
        { name: 'Sub-Agente Analytics', role: 'Monitoramento de Dados', prompt: 'Analise métricas e gere insights.' }
      ]

      for (const item of subAgentsData) {
        await prisma.agent.create({
          data: {
            ...item,
            agencyId: agency.id,
            aiProviderId: provider.id,
            parentAgentId: masterId
          }
        })
      }
      console.log(`   ✅ Equipe de 3 sub-agentes criada.`)
    }

    // 3. Garante permissões iniciais
    await prisma.agencyPermission.upsert({
      where: { agencyId: agency.id },
      update: {},
      create: {
        agencyId: agency.id,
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
        canViewChannels: true,
        canConnectChannels: true,
        canViewUsers: true,
        canCreateUsers: true
      }
    })
    console.log(`   ✅ Permissões padrão configuradas.`)
  }

  console.log('\n✨ Provisionamento concluído para todas as empresas!')
}

provisionAgencies()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
