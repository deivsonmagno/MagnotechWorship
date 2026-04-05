import { createClient } from '@/lib/supabase/server'
import { UserRole, hasPermission } from '@/types/auth'

export async function getCurrentUserRole(): Promise<UserRole> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return 'viewer'

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return (profile?.role as UserRole) || 'viewer'
}

export async function authorize(requiredRole: UserRole) {
  const role = await getCurrentUserRole()
  
  if (!hasPermission(role, requiredRole)) {
    throw new Error('Acesso negado: você não tem permissão para esta ação.')
  }
  
  return { role }
}

export async function isSuperAdmin() {
  const role = await getCurrentUserRole()
  return role === 'super_admin'
}
