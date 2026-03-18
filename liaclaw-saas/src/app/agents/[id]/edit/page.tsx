import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import AgentForm from '../AgentForm'
import { getAIProviders } from '../../actions'
import { getAuthenticatedUser } from '@/lib/auth-utils'
import { redirect } from 'next/navigation'

export default async function EditAgentPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const user = await getAuthenticatedUser()
    if (!user) return redirect('/login')

    const isMaster = user.role === 'MASTER_ADMIN'

    const agent = await prisma.agent.findFirst({
        where: { 
            id,
            ...(isMaster ? {} : { agencyId: user.agencyId! })
        },
        include: {
            aiProvider: true,
            tools: true,
            skills: true,
            plugins: true,
            agency: {
                include: {
                    allowedTools: true,
                    allowedSkills: true,
                }
            }
        }
    })

    if (!agent) {
        notFound()
    }

    const [providers, otherAgents] = await Promise.all([
        getAIProviders(),
        prisma.agent.findMany({
            where: { 
                agencyId: agent.agencyId,
                id: { not: id }
            },
            select: { id: true, name: true, role: true }
        })
    ])

    return <AgentForm agent={agent} providers={providers} otherAgents={otherAgents} />
}
