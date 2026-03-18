
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

const SYSTEM_AGENTS_PATH = '/home/guest/Área de trabalho/liaclaw/.agent/agentes_sistema'

async function main() {
  console.log('🚀 Iniciando seeding do Sistema Elite de Agentes...')

  const targetAgencyId = 'liaclaw-pro' // Usando a agência correta do sistema

  // 1. Garantir que a Agência existe
  let agency = await prisma.agency.findFirst({ where: { slug: targetAgencyId } })
  if (!agency) {
    agency = await prisma.agency.create({
      data: {
        id: targetAgencyId,
        name: 'LIA CLAW Pro',
        slug: targetAgencyId,
      }
    })
  }

  // 2. Garantir que o Provider existe
  const provider = await prisma.aIProvider.upsert({
    where: { id: 'agent-lia-ai-provider' },
    update: {},
    create: {
      id: 'agent-lia-ai-provider',
      type: 'GROQ',
      name: 'Groq (SaaS)',
      model: 'llama-3.3-70b-versatile',
      apiKey: process.env.GROQ_API_KEY || 'default_key'
    }
  })

  // 3. Criar Orquestrador Master se não existir
  const orchestratorMaster = await prisma.agent.upsert({
    where: { id: 'agent-mkt-master' },
    update: {
        name: 'Orquestrador Master',
        role: 'Diretor de Marketing AI',
        prompt: 'Você é o Diretor de Marketing da Agência. Sua função é receber pedidos complexos do cliente, dividir em sub-tarefas e delegar para seus sub-agentes especialistas (Financeiro, Criativo, BI, etc). Revise SEMPRE o trabalho deles antes de responder ao cliente. Use "delegar_tarefa" para mandar ordens.',
    },
    create: {
      id: 'agent-mkt-master',
      name: 'Orquestrador Master',
      role: 'Diretor de Marketing AI',
      prompt: 'Você é o Diretor de Marketing da Agência. Sua função é receber pedidos complexos do cliente, dividir em sub-tarefas e delegar para seus sub-agentes especialistas (Financeiro, Criativo, BI, etc). Revise SEMPRE o trabalho deles antes de responder ao cliente. Use "delegar_tarefa" para mandar ordens.',
      agencyId: agency.id,
      aiProviderId: provider.id,
    }
  })

  // 4. Limpar agentes antigos desta agência (exceto o orquestrador master)
  console.log('🧹 Limpando agentes antigos...')
  await prisma.agent.deleteMany({
    where: {
      agencyId: agency.id,
      id: { notIn: [orchestratorMaster.id] }
    }
  })

  // 5. Processar os 10 Agentes Principais
  const agentesFiles = fs.readdirSync(path.join(SYSTEM_AGENTS_PATH, 'agentes'))
  
  for (const file of agentesFiles) {
    if (!file.endsWith('.md')) continue
    
    const content = fs.readFileSync(path.join(SYSTEM_AGENTS_PATH, 'agentes', file), 'utf-8')
    const agentId = file.replace('_agent.md', '')
    
    // Regex mais flexível para pegar o nome após o emoji ou o símbolo de início h1
    const nameMatch = content.match(/^#\s+(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[^\w\s])?\s*(.+)$/m)
    const agentName = nameMatch ? nameMatch[1].trim() : agentId
    
    console.log(`📦 Criando Agente Principal: ${agentName}...`)
    
    const mainAgent = await prisma.agent.upsert({
      where: { id: `main-${agentId}` },
      update: {
        name: agentName,
        role: 'Agente Principal Especialista',
        prompt: content,
        agencyId: agency.id,
        aiProviderId: provider.id,
        parentAgentId: orchestratorMaster.id
      },
      create: {
        id: `main-${agentId}`,
        name: agentName,
        role: 'Agente Principal Especialista',
        prompt: content,
        agencyId: agency.id,
        aiProviderId: provider.id,
        parentAgentId: orchestratorMaster.id
      }
    })

    // 6. Criar as 10 funções (Sub-agentes) para este agente
    const functions = [
      'planejador', 'otimizador', 'analisador', 'gerente', 
      'gerador', 'preditor', 'monitor', 'pesquisador', 
      'construtor', 'consultor'
    ]

    for (const func of functions) {
      const promptFile = `${agentId}_${func}.md`
      const promptPath = path.join(SYSTEM_AGENTS_PATH, 'prompts_sistema', promptFile)
      
      if (fs.existsSync(promptPath)) {
        const promptContent = fs.readFileSync(promptPath, 'utf-8')
        const subAgentId = `${agentId}-${func}`
        const subAgentName = `${agentName} — ${func.charAt(0).toUpperCase() + func.slice(1)}`

        await prisma.agent.upsert({
          where: { id: subAgentId },
          update: {
            name: subAgentName,
            role: `Sub-agente ${func}`,
            prompt: promptContent,
            agencyId: agency.id,
            aiProviderId: provider.id,
            parentAgentId: mainAgent.id
          },
          create: {
            id: subAgentId,
            name: subAgentName,
            role: `Sub-agente ${func}`,
            prompt: promptContent,
            agencyId: agency.id,
            aiProviderId: provider.id,
            parentAgentId: mainAgent.id
          }
        })
      }
    }
  }

  console.log('✅ Sistema Elite de Agentes semeado com sucesso!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
