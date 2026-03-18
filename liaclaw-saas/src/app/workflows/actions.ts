'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getWorkflows() {
  return prisma.workflow.findMany({
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
    include: {
      agencies: {
        include: { agency: { select: { id: true, name: true } } }
      }
    }
  })
}

export async function getWorkflowById(id: string) {
  return prisma.workflow.findUnique({
    where: { id },
    include: {
      agencies: {
        include: { agency: { select: { id: true, name: true, slug: true } } }
      }
    }
  })
}

export async function createWorkflow(data: {
  name: string
  description: string
  category: string
  icon?: string
  color?: string
  nodes?: any
  edges?: any
}) {
  const workflow = await prisma.workflow.create({
    data: {
      name: data.name,
      description: data.description,
      category: data.category as any,
      icon: data.icon || 'Zap',
      color: data.color || 'blue',
      isSystem: false,
      isActive: true,
      nodes: data.nodes || [],
      edges: data.edges || [],
    }
  })
  revalidatePath('/workflows')
  return workflow
}

export async function updateWorkflow(id: string, data: {
  name?: string
  description?: string
  category?: string
  icon?: string
  color?: string
  isActive?: boolean
  nodes?: any
  edges?: any
}) {
  const workflow = await prisma.workflow.update({
    where: { id },
    data: {
      ...data,
      category: data.category as any,
    }
  })
  revalidatePath('/workflows')
  return workflow
}

export async function deleteWorkflow(id: string) {
  await prisma.agencyWorkflow.deleteMany({ where: { workflowId: id } })
  await prisma.workflow.delete({ where: { id } })
  revalidatePath('/workflows')
}

export async function toggleWorkflowActive(id: string, isActive: boolean) {
  const workflow = await prisma.workflow.update({
    where: { id },
    data: { isActive }
  })
  revalidatePath('/workflows')
  return workflow
}

export async function toggleWorkflowForAgency(workflowId: string, agencyId: string, isActive: boolean) {
  const existing = await prisma.agencyWorkflow.findUnique({
    where: { agencyId_workflowId: { agencyId, workflowId } }
  })

  if (existing) {
    if (!isActive) {
      await prisma.agencyWorkflow.delete({
        where: { id: existing.id }
      })
    } else {
      await prisma.agencyWorkflow.update({
        where: { id: existing.id },
        data: { isActive }
      })
    }
  } else if (isActive) {
    await prisma.agencyWorkflow.create({
      data: { agencyId, workflowId, isActive: true }
    })
  }

  revalidatePath('/workflows')
}

export async function getAgencies() {
  return prisma.agency.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: 'asc' }
  })
}

export async function updateWorkflowNodes(id: string, nodes: any, edges: any) {
  const workflow = await prisma.workflow.update({
    where: { id },
    data: { nodes, edges }
  })
  revalidatePath('/workflows')
  return workflow
}
