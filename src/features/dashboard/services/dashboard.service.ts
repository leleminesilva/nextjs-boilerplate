import { createClient } from '@/lib/supabase/server'
import type { DashboardClientesData, DashboardOrcamentosData, DashboardAgendaData } from '../types'
import type { CompromissoComCliente } from '@/features/agenda/types'

export async function getDashboardClientes(): Promise<DashboardClientesData> {
  try {
    const supabase = await createClient()
    const { count } = await supabase
      .from('clientes')
      .select('*', { count: 'exact', head: true })
      .eq('ativo', true)
    return { total: count ?? 0 }
  } catch {
    return { total: 0 }
  }
}

export async function getDashboardOrcamentos(): Promise<DashboardOrcamentosData> {
  try {
    const supabase = await createClient()
    const [
      { count: total },
      { count: aprovados },
      { count: pendentes },
    ] = await Promise.all([
      supabase.from('orcamentos').select('*', { count: 'exact', head: true }),
      supabase.from('orcamentos').select('*', { count: 'exact', head: true }).eq('status', 'aprovado'),
      supabase.from('orcamentos').select('*', { count: 'exact', head: true }).in('status', ['rascunho', 'enviado']),
    ])
    return { total: total ?? 0, aprovados: aprovados ?? 0, pendentes: pendentes ?? 0 }
  } catch {
    return { total: 0, aprovados: 0, pendentes: 0 }
  }
}

export async function getDashboardAgenda(): Promise<DashboardAgendaData> {
  try {
    const supabase = await createClient()
    const now = new Date()
    const hoje0 = new Date(now)
    hoje0.setHours(0, 0, 0, 0)
    const hoje1 = new Date(now)
    hoje1.setHours(23, 59, 59, 999)

    const { data, count } = await supabase
      .from('compromissos')
      .select('*, cliente:clientes(id, nome)', { count: 'exact' })
      .gte('data_hora', hoje0.toISOString())
      .lte('data_hora', hoje1.toISOString())
      .order('data_hora', { ascending: true })
      .limit(10)

    return {
      total: count ?? 0,
      compromissos: (data ?? []) as unknown as CompromissoComCliente[],
    }
  } catch {
    return { total: 0, compromissos: [] }
  }
}
