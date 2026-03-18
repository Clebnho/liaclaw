import { prisma } from '@/lib/prisma'
import { getAuthenticatedUser } from '@/lib/auth-utils'
import { redirect } from 'next/navigation'
import AgentCreateForm from './AgentCreateForm'

export default async function NewAgentPage({
    searchParams,
}: {
    searchParams: Promise<{ agencyId?: string }>;
}) {
    const { agencyId: queryAgencyId } = await searchParams
    const user = await getAuthenticatedUser()
    if (!user) return redirect('/login')

    const isMaster = user.role === 'MASTER_ADMIN'
    const targetAgencyId = (isMaster && queryAgencyId) ? queryAgencyId : user.agencyId

    if (!targetAgencyId) {
        return redirect('/login')
    }

    const [providers, possibleParents, agencies] = await Promise.all([
        prisma.aIProvider.findMany(),
        prisma.agent.findMany({
            where: { agencyId: targetAgencyId, parentAgentId: null },
            select: { id: true, name: true, role: true }
        }),
        isMaster ? prisma.agency.findMany({ select: { id: true, name: true } }) : null
    ])

    return (
        <div className="container mx-auto py-10 max-w-5xl">
            <AgentCreateForm 
                providers={providers} 
                possibleParents={possibleParents}
                targetAgencyId={targetAgencyId}
                isMaster={isMaster}
                agencies={agencies || []}
            />
        </div>
    )
}
