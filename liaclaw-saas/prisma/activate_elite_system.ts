
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

const SYSTEM_PATH = '/home/guest/Área de trabalho/liaclaw/.agent/agentes_sistema'
const TARGET_AGENCY_SLUG = 'liaclaw-pro'
const MASTER_AGENT_ID = 'agent-mkt-master'

async function main() {
    console.log('🚀 Iniciando Ativação Total do Sistema Elite...')

    // 1. Buscar Agência
    const agency = await prisma.agency.findUnique({
        where: { slug: TARGET_AGENCY_SLUG },
        include: { allowedTools: true, allowedSkills: true }
    })

    if (!agency) {
        console.error(`❌ Agência ${TARGET_AGENCY_SLUG} não encontrada!`)
        return
    }

    console.log(`✅ Agência encontrada: ${agency.name} (${agency.id})`)

    // 2. Ativar Ferramentas (Tools)
    console.log('🔧 Ativando Ferramentas...')
    const tools = await prisma.tool.findMany()
    
    // Vincular todas as ferramentas à agência (allowedTools)
    for (const tool of tools) {
        await prisma.agency.update({
            where: { id: agency.id },
            data: {
                allowedTools: { connect: { id: tool.id } }
            }
        })
    }

    // Vincular ferramentas ao Orquestrador Master
    const masterAgent = await prisma.agent.findUnique({ where: { id: MASTER_AGENT_ID } })
    if (masterAgent) {
        for (const tool of tools) {
            await prisma.agent.update({
                where: { id: masterAgent.id },
                data: {
                    tools: { connect: { id: tool.id } }
                }
            })
        }
        console.log(`✅ Todas as ferramentas (${tools.length}) vinculadas ao Orquestrador Master.`)
    }

    // 3. Processar Skills
    console.log('📚 Processando Skills do Sistema...')
    const skillsDir = path.join(SYSTEM_PATH, 'skills')
    if (fs.existsSync(skillsDir)) {
        const skillFiles = fs.readdirSync(skillsDir).filter(f => f.endsWith('.md'))
        
        for (const file of skillFiles) {
            const content = fs.readFileSync(path.join(skillsDir, file), 'utf-8')
            const skillNameBase = file.replace('_skill.md', '')
            const skillId = `skill-${skillNameBase}`
            const agentId = skillNameBase.replace(/_/g, '-') // ads_analisador -> ads-analisador

            // Criar ou atualizar a Skill
            const skill = await prisma.skill.upsert({
                where: { id: skillId },
                update: {
                    name: `Skill Elite: ${skillNameBase.toUpperCase()}`,
                    description: `Capacidade técnica avançada para o agente ${agentId}.`
                },
                create: {
                    id: skillId,
                    name: `Skill Elite: ${skillNameBase.toUpperCase()}`,
                    description: `Capacidade técnica avançada para o agente ${agentId}.`
                }
            })

            // Criar Versão da Skill
            const version = await prisma.skillVersion.create({
                data: {
                    skillId: skill.id,
                    version: '1.0.0',
                    prompt: content
                }
            })

            // Vincular à Agência (allowedSkills)
            await prisma.agency.update({
                where: { id: agency.id },
                data: {
                    allowedSkills: { connect: { id: skill.id } }
                }
            })

            // Ativar Versão para a Agência (AgencySkill)
            await prisma.agencySkill.upsert({
                where: {
                    agencyId_skillId: {
                        agencyId: agency.id,
                        skillId: skill.id
                    }
                },
                update: {
                    activeVersionId: version.id
                },
                create: {
                    agencyId: agency.id,
                    skillId: skill.id,
                    activeVersionId: version.id
                }
            })

            // Vincular Skill ao Agente correspondente
            const targetAgent = await prisma.agent.findUnique({ where: { id: agentId } })
            if (targetAgent) {
                await prisma.agent.update({
                    where: { id: targetAgent.id },
                    data: {
                        skills: { connect: { id: skill.id } },
                        // Também dar acesso às ferramentas globais para todos os agentes
                        tools: { connect: tools.map(t => ({ id: t.id })) }
                    }
                })
                // console.log(`   🔗 Skill vinculada ao agente: ${agentId}`)
            }
        }
        console.log(`✅ ${skillFiles.length} Skills processadas e vinculadas.`)
    }

    // 4. Garantir Permissões Totais
    console.log('🔐 Garantindo permissões totais para liaclaw-pro...')
    await prisma.agencyPermission.upsert({
        where: { agencyId: agency.id },
        update: {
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
            canDeleteUsers: true
        },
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
            canCreateTools: true,
            canDeleteTools: true,
            canViewChannels: true,
            canConnectChannels: true,
            canEditChannels: true,
            canDeleteChannels: true,
            canViewUsers: true,
            canCreateUsers: true,
            canEditUsers: true,
            canDeleteUsers: true
        }
    })

    console.log('✨ ATIVAÇÃO CONCLUÍDA COM SUCESSO!')
}

main()
    .catch(e => {
        console.error('❌ Erro durante ativação:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
