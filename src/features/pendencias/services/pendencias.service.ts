import { createClient } from '@/lib/supabase/server'
import type { Pendencia } from '../types'

export async function getPendenciasAbertas(): Promise<Pendencia[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('pendencias')
    .select('*')
    .eq('resolvida', false)
    .order('created_at', { ascending: false })
  return (data ?? []) as Pendencia[]
}

export async function getPendencias(params: { resolvida?: boolean } = {}): Promise<Pendencia[]> {
  const supabase = await createClient()
  let query = supabase
    .from('pendencias')
    .select('*')
    .order('created_at', { ascending: false })

  if (params.resolvida !== undefined) {
    query = query.eq('resolvida', params.resolvida)
  }

  const { data } = await query
  return (data ?? []) as Pendencia[]
}

export async function getQuantidadePendencias(): Promise<number> {
  try {
    const supabase = await createClient()
    const { count } = await supabase
      .from('pendencias')
      .select('*', { count: 'exact', head: true })
      .eq('resolvida', false)
    return count ?? 0
  } catch {
    return 0
  }
}
