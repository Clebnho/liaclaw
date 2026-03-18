import { prisma } from '@/lib/prisma'
import SkillManager from './SkillManager'

export default async function AdminSkillsPage() {
    const skills = await prisma.skill.findMany({
        include: {
            versions: {
                orderBy: { createdAt: 'desc' }
            },
            agencies: {
                include: { agency: true }
            }
        } as any,
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className="container mx-auto py-10">
            <SkillManager initialSkills={skills} />
        </div>
    )
}
