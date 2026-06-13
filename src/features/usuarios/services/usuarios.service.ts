import { createClient } from '@/lib/supabase/server'
import type { GetUsuariosParams } from '../types'

export async function getUsuarios(params: GetUsuariosParams = {}) {
  const { search = '', cargo, ativo } = params
  const supabase = await createClient()

  let query = supabase
    .from('usuarios')
    .select('*', { count: 'exact' })
    .order('nome')

  if (search.trim()) {
    query = query.or(`nome.ilike.%${search}%,email.ilike.%${search}%`)
  }

  if (cargo) {
    query = query.eq('cargo', cargo)
  }

  if (ativo !== undefined) {
    query = query.eq('ativo', ativo)
  }

  return query
}

export async function getUsuario(id: string) {
  const supabase = await createClient()
  return supabase.from('usuarios').select('*').eq('id', id).single()
}
