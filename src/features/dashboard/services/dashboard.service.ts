import { createClient } from '@/lib/supabase/server'
import type { DashboardClientesData, DashboardOrcamentosData, DashboardAgendaData, DashboardOperacionalData } from '../types'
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

export async function getDashboardOperacional(): Promise<DashboardOperacionalData> {
  try {
    const supabase = await createClient()
    const now  = new Date()
    const hoje = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    const ama = new Date(now)
    ama.setDate(ama.getDate() + 1)
    const amanha = `${ama.getFullYear()}-${String(ama.getMonth() + 1).padStart(2, '0')}-${String(ama.getDate()).padStart(2, '0')}`

    const mesInicio = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    const mesFim    = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const mesFimStr = `${mesFim.getFullYear()}-${String(mesFim.getMonth() + 1).padStart(2, '0')}-${String(mesFim.getDate()).padStart(2, '0')}`

    const [
      { count: instHoje },
      { count: instAmanha },
      { count: osAtrasadas },
      { count: osConcluidas },
      { count: osEmExecucao },
    ] = await Promise.all([
      supabase.from('ordens_servico').select('*', { count: 'exact', head: true }).eq('data_instalacao', hoje).not('status', 'in', '("concluida","cancelada")'),
      supabase.from('ordens_servico').select('*', { count: 'exact', head: true }).eq('data_instalacao', amanha).not('status', 'in', '("concluida","cancelada")'),
      supabase.from('ordens_servico').select('*', { count: 'exact', head: true }).lt('data_instalacao', hoje).not('status', 'in', '("concluida","cancelada")'),
      supabase.from('ordens_servico').select('*', { count: 'exact', head: true }).eq('status', 'concluida').gte('concluida_em', `${mesInicio}T00:00:00`).lte('concluida_em', `${mesFimStr}T23:59:59`),
      supabase.from('ordens_servico').select('*', { count: 'exact', head: true }).in('status', ['em_execucao', 'pronta_para_saida']),
    ])

    return {
      instalacoes_hoje:      instHoje      ?? 0,
      instalacoes_amanha:    instAmanha    ?? 0,
      os_atrasadas:          osAtrasadas   ?? 0,
      os_concluidas_mes:     osConcluidas  ?? 0,
      os_em_execucao_hoje:   osEmExecucao  ?? 0,
    }
  } catch {
    return { instalacoes_hoje: 0, instalacoes_amanha: 0, os_atrasadas: 0, os_concluidas_mes: 0, os_em_execucao_hoje: 0 }
  }
}
