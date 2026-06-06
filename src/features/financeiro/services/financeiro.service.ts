import { createClient } from '@/lib/supabase/server'
import type { LancamentoTipo, LancamentoStatus, FluxoCaixaData } from '../types'

export type GetLancamentosParams = {
  tipo: LancamentoTipo
  status?: string
  search?: string
  page?: number
  pageSize?: number
}

export async function getLancamentos(params: GetLancamentosParams) {
  const { tipo, status, search = '', page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  let query = supabase
    .from('lancamentos')
    .select('*, cliente:clientes(id, nome)', { count: 'exact' })
    .eq('tipo', tipo)
    .order('vencimento', { ascending: true })
    .range(offset, offset + pageSize - 1)

  if (status && status !== 'todos') {
    query = query.eq('status', status as LancamentoStatus)
  }

  if (search.trim()) {
    query = query.ilike('descricao', `%${search}%`)
  }

  return query
}

export async function getLancamento(id: string) {
  const supabase = await createClient()
  return supabase
    .from('lancamentos')
    .select('*, cliente:clientes(id, nome)')
    .eq('id', id)
    .single()
}

export async function getFluxoCaixa(mes: number, ano: number): Promise<FluxoCaixaData> {
  const supabase = await createClient()

  const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`
  const fim    = new Date(ano, mes, 0).toISOString().split('T')[0] // last day of month

  // Pagos no mês (data_pagamento dentro do período)
  const { data: pagos } = await supabase
    .from('lancamentos')
    .select('tipo, valor')
    .eq('status', 'pago')
    .gte('data_pagamento', inicio)
    .lte('data_pagamento', fim)

  // Em aberto com vencimento no mês
  const { data: abertos } = await supabase
    .from('lancamentos')
    .select('tipo, valor')
    .eq('status', 'aberto')
    .gte('vencimento', inicio)
    .lte('vencimento', fim)

  const entradas  = pagos?.filter(l => l.tipo === 'receita').reduce((s, l) => s + Number(l.valor), 0) ?? 0
  const saidas    = pagos?.filter(l => l.tipo === 'despesa').reduce((s, l) => s + Number(l.valor), 0) ?? 0
  const aReceber  = abertos?.filter(l => l.tipo === 'receita').reduce((s, l) => s + Number(l.valor), 0) ?? 0
  const aPagar    = abertos?.filter(l => l.tipo === 'despesa').reduce((s, l) => s + Number(l.valor), 0) ?? 0

  return { entradas, saidas, saldo: entradas - saidas, aReceber, aPagar }
}

export async function getLancamentosDoMes(mes: number, ano: number) {
  const supabase = await createClient()

  const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`
  const fim    = new Date(ano, mes, 0).toISOString().split('T')[0]

  // Busca em aberto com vencimento no mês
  const { data: abertos } = await supabase
    .from('lancamentos')
    .select('*, cliente:clientes(id, nome)')
    .eq('status', 'aberto')
    .gte('vencimento', inicio)
    .lte('vencimento', fim)

  // Busca pagos com data_pagamento no mês
  const { data: pagos } = await supabase
    .from('lancamentos')
    .select('*, cliente:clientes(id, nome)')
    .eq('status', 'pago')
    .gte('data_pagamento', inicio)
    .lte('data_pagamento', fim)

  const todos = [...(abertos ?? []), ...(pagos ?? [])]
  todos.sort((a, b) => (a.vencimento ?? '').localeCompare(b.vencimento ?? ''))

  return { data: todos, error: null }
}
