'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireMasterAdmin } from '@/lib/auth-utils'

export async function createSkill(data: { name: string, description: string }) {
    await requireMasterAdmin()
    const skill = await (prisma as any).skill.create({
        data
    })
    revalidatePath('/admin/skills')
    return skill
}

export async function createSkillVersion(skillId: string, data: { version: string, prompt: string }) {
    await requireMasterAdmin()
    const version = await (prisma as any).skillVersion.create({
        data: {
            skillId,
            ...data
        }
    })
    revalidatePath('/admin/skills')
    return version
}

export async function deleteSkill(id: string) {
    await requireMasterAdmin()
    await (prisma as any).skill.delete({ where: { id } })
    revalidatePath('/admin/skills')
}

export async function setAgencySkillVersion(agencyId: string, skillId: string, versionId: string) {
    const admin = await requireMasterAdmin()
    
    const agencySkill = await (prisma as any).agencySkill.upsert({
        where: {
            agencyId_skillId: { agencyId, skillId }
        },
        update: {
            activeVersionId: versionId
        },
        create: {
            agencyId,
            skillId,
            activeVersionId: versionId
        }
    })

    // AUDITORIA
    await (prisma as any).auditLog.create({
        data: {
            userId: admin.id,
            agencyId,
            action: 'SET_AGENCY_SKILL_VERSION',
            resource: 'AgencySkill',
            resourceId: agencySkill.id,
            details: { skillId, versionId }
        }
    })

    revalidatePath('/admin/agencies')
    return agencySkill
}

export async function removeAgencySkill(agencyId: string, skillId: string) {
    const admin = await requireMasterAdmin()
    
    await (prisma as any).agencySkill.delete({
        where: {
            agencyId_skillId: { agencyId, skillId }
        }
    })

    // AUDITORIA
    await (prisma as any).auditLog.create({
        data: {
            userId: admin.id,
            agencyId,
            action: 'REMOVE_AGENCY_SKILL',
            resource: 'Agency',
            resourceId: agencyId,
            details: { skillId }
        }
    })

    revalidatePath('/admin/agencies')
}
