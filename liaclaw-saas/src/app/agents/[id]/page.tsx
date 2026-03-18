import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import AgentForm from './AgentForm'
import { getAIProviders } from '../actions'

export default async function AgentDetailPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const agent = await prisma.agent.findUnique({
        where: { id },
        include: {
            tools: true,
            skills: true,
            plugins: true,
            agency: {
                include: {
                    allowedTools: true,
                    allowedSkills: true,
                    allowedPlugins: true
                }
            }
        }
    })

    if (!agent) {
        notFound()
    }

    const providers = await getAIProviders()

    // Busca outros agentes da mesma agência para permitir orquestração
    const otherAgents = await prisma.agent.findMany({
        where: { 
            agencyId: agent.agencyId,
            id: { not: agent.id }
        },
        select: { id: true, name: true }
    })

    return (
        <div className="p-8">
            <AgentForm 
                agent={agent} 
                providers={providers} 
                otherAgents={otherAgents}
            />
        </div>
    )
}
