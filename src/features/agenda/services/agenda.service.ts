import { createClient } from '@/lib/supabase/server'
import type { CompromissoStatus } from '../types'

export type AgendaView = 'hoje' | 'amanha' | 'futuros'

export type GetCompromissosParams = {
  view?: AgendaView
  status?: string
  search?: string
  page?: number
  pageSize?: number
}

export async function getCompromissos(params: GetCompromissosParams = {}) {
  const { view = 'hoje', status, search = '', page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  const now    = new Date()
  const hoje0  = new Date(now); hoje0.setHours(0, 0, 0, 0)
  const hoje1  = new Date(now); hoje1.setHours(23, 59, 59, 999)
  const ama0   = new Date(hoje0); ama0.setDate(ama0.getDate() + 1)
  const ama1   = new Date(hoje1); ama1.setDate(ama1.getDate() + 1)

  let query = supabase
    .from('compromissos')
    .select('*, cliente:clientes(id, nome)', { count: 'exact' })
    .order('data_hora', { ascending: true })
    .range(offset, offset + pageSize - 1)

  if (view === 'hoje') {
    query = query.gte('data_hora', hoje0.toISOString()).lte('data_hora', hoje1.toISOString())
  } else if (view === 'amanha') {
    query = query.gte('data_hora', ama0.toISOString()).lte('data_hora', ama1.toISOString())
  } else {
    // futuros: a partir de depois de amanhã
    query = query.gt('data_hora', ama1.toISOString())
  }

  if (status && status !== 'todos') {
    query = query.eq('status', status as CompromissoStatus)
  }

  if (search.trim()) {
    query = query.or(`titulo.ilike.%${search}%`)
  }

  return query
}

export async function getCompromisso(id: string) {
  const supabase = await createClient()
  return supabase
    .from('compromissos')
    .select('*, cliente:clientes(id, nome)')
    .eq('id', id)
    .single()
}
