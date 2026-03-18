import { prisma } from './prisma'
import { ProviderType } from '@prisma/client'

import { promises as fs } from 'fs'
import * as path from 'path'

const SYSTEM_AGENTS_ROOT = path.join(process.cwd(), '..', '.agent', 'agentes_sistema')

export async function cloneEliteSystemForAgency(
  agencyId: string, 
  options: { 
    mode?: 'economic' | 'premium', 
    activeModules?: string[],
    initialContext?: string,
    basePrompt?: string
  } = {}
) {

  console.log(`🚀 Clonando Sistema Elite para agência: ${agencyId} [Modo: ${options.mode || 'padrão'}]`)


  // 1. Determinar o Provider a ser usado
  const agency = await prisma.agency.findUnique({ where: { id: agencyId } })
  let targetProviderId = agency?.standardProviderId

  if (!targetProviderId) {
    if (options.mode === 'economic') {
      // Prioriza providers locais ou baratos para o modo econômico
      const ollamaProvider = await prisma.aIProvider.findFirst({
        where: { type: 'OLLAMA' as ProviderType }
      })

      targetProviderId = ollamaProvider?.id || 'ollama-llama3'
    } else {
      const defaultProvider = await prisma.aIProvider.findFirst({
        where: { type: 'GROQ', model: { contains: '70b' } }
      })
      targetProviderId = defaultProvider?.id || 'groq-llama-3-3-70b'
    }
  }


  // 2. Criar Orquestrador Master ÚNICO para esta agência
  const orchestratorMaster = await prisma.agent.create({
    data: {
      name: 'Orquestrador Master',
      role: 'Diretor de Marketing AI',
      prompt: `Você é o Diretor de Marketing da Agência ${agency?.name || ''}. 
Contexto da Empresa: ${options.initialContext || 'Empresa em fase de onboarding.'}

Sua função é receber pedidos complexos do cliente, dividir em sub-tarefas e delegar para seus sub-agentes especialistas. 
${options.basePrompt ? `\nInstruções Específicas: ${options.basePrompt}` : ''}

Use "delegar_tarefa" para mandar ordens.`,
      agencyId: agencyId,
      aiProviderId: targetProviderId,
    }

  })

  // 3. Processar os 10 Agentes Principais (Async/Parallel safe)
  const agentesFiles = await fs.readdir(path.join(SYSTEM_AGENTS_ROOT, 'agentes'))
  
  const agentsToProcess = agentesFiles.filter(file => {
    if (!file.endsWith('.md')) return false
    
    // Se módulos ativos foram informados, filtrar agentes
    if (options.activeModules && options.activeModules.length > 0) {
      const agentSlug = file.replace('_agent.md', '').toLowerCase()
      // Mapeamento simples de slug para módulo
      const moduleMap: Record<string, string> = {
        'atendimento': 'atendimento',
        'leads': 'atendimento',
        'criativo': 'marketing',
        'copywriter': 'marketing',
        'financeiro': 'financeiro',
        'juridico': 'juridico'
      }
      const agentModule = moduleMap[agentSlug]
      if (agentModule && !options.activeModules.includes(agentModule)) return false
    }
    return true
  })

  for (const file of agentsToProcess) {

    const content = await fs.readFile(path.join(SYSTEM_AGENTS_ROOT, 'agentes', file), 'utf-8')
    const agentSlug = file.replace('_agent.md', '')
    
    const nameMatch = content.match(/^#\s+(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[^\w\s])?\s*(.+)$/m)
    const agentName = nameMatch ? nameMatch[1].trim() : agentSlug
    
    const mainAgent = await prisma.agent.create({
      data: {
        name: agentName,
        role: 'Agente Principal Especialista',
        prompt: content,
        agencyId: agencyId,
        aiProviderId: targetProviderId,
        parentAgentId: orchestratorMaster.id
      }
    })

    // 4. Criar as sub-funções para este agente (Async)
    const functions = [
      'planejador', 'otimizador', 'analisador', 'gerente', 
      'gerador', 'preditor', 'monitor', 'pesquisador', 
      'construtor', 'consultor'
    ]

    const subAgentPromises = functions.map(async (func) => {
      const promptFile = `${agentSlug}_${func}.md`
      const promptPath = path.join(SYSTEM_AGENTS_ROOT, 'prompts_sistema', promptFile)
      
      try {
        const promptContent = await fs.readFile(promptPath, 'utf-8')
        const subAgentName = `${agentName} — ${func.charAt(0).toUpperCase() + func.slice(1)}`

        return prisma.agent.create({
          data: {
            name: subAgentName,
            role: `Sub-agente ${func}`,
            prompt: promptContent,
            agencyId: agencyId,
            aiProviderId: targetProviderId,
            parentAgentId: mainAgent.id
          }
        })
      } catch (e) {
        // Skip if prompt file doesn't exist
        return null
      }
    })

    await Promise.all(subAgentPromises)
  }

  console.log(`✅ Sistema Elite clonado para ${agencyId}`)
  return orchestratorMaster
}
