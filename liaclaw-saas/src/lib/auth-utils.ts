import { createClient } from '@/utils/supabase/server'
import { prisma } from './prisma'
import { Role } from '@prisma/client'

export async function getAuthenticatedUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  const prismaUser = await prisma.user.findUnique({
    where: { email: user.email },
    include: { agency: true }
  })

  return prismaUser
}

/**
 * Garante que o usuário está autenticado e retorna seu agencyId.
 * Se for MASTER_ADMIN, pode não ter um agencyId fixo (depende da lógica de admin).
 */
export async function requireAgencyId(): Promise<string> {
  const user = await getAuthenticatedUser()
  
  if (!user || !user.agencyId) {
    throw new Error('Acesso negado: Agência não identificada.')
  }
  
  return user.agencyId
}

/**
 * Verifica se o usuário é MASTER_ADMIN
 */
export async function requireMasterAdmin() {
  const user = await getAuthenticatedUser()
  
  if (!user || user.role !== Role.MASTER_ADMIN) {
    throw new Error('Acesso negado: Requer privilégios de Administrador Master.')
  }
  
  return user
}

type PermissionKey = 
  | 'canViewAgents' | 'canCreateAgents' | 'canEditAgents' | 'canDeleteAgents'
  | 'canViewSubAgents' | 'canCreateSubAgents' | 'canEditSubAgents' | 'canDeleteSubAgents'
  | 'canViewSkills' | 'canCreateSkills' | 'canEditSkills' | 'canDeleteSkills'
  | 'canViewTools' | 'canActivateTools' | 'canCreateTools' | 'canDeleteTools'
  | 'canViewChannels' | 'canConnectChannels' | 'canEditChannels' | 'canDeleteChannels'
  | 'canViewUsers' | 'canCreateUsers' | 'canEditUsers' | 'canDeleteUsers'

/**
 * Verifica se a agência do usuário tem uma permissão específica.
 */
export async function requirePermission(permission: PermissionKey) {
  const user = await getAuthenticatedUser()
  
  if (!user) throw new Error('Não autenticado')
  if (user.role === Role.MASTER_ADMIN) return user // Admin Master tem todas permissões

  if (!user.agencyId) throw new Error('Usuário sem agência vinculada')

  const permissions = await prisma.agencyPermission.findUnique({
    where: { agencyId: user.agencyId }
  })

  if (!permissions || !permissions[permission]) {
    throw new Error(`Acesso negado: Sem permissão para ${permission}`)
  }

  return user
}
