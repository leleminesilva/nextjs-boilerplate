import { createClient } from '@/lib/supabase/server'
import type { OrdemServicoComDetalhes, OrdemServicoListItem } from '../types'

export async function getOrdensServico(params: {
  search?: string
  status?: string
  page?: number
  pageSize?: number
} = {}) {
  const { search = '', status, page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  let query = supabase
    .from('ordens_servico')
    .select('id, numero, status, data_instalacao, created_at, cliente:clientes(nome)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + pageSize - 1)

  if (status && status !== 'todos') query = query.eq('status', status)
  if (search.trim()) {
    const num = parseInt(search.trim(), 10)
    if (!isNaN(num)) query = query.eq('numero', num)
  }

  const { data, error, count } = await query

  return {
    data: (data ?? []) as unknown as OrdemServicoListItem[],
    total: count ?? 0,
    error,
  }
}

export async function getOrdemServico(id: string): Promise<OrdemServicoComDetalhes | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('ordens_servico')
    .select(`
      *,
      concluida_por_usuario:usuarios!ordens_servico_concluida_por_fkey(nome),
      itens:ordens_servico_itens(*),
      materiais:ordens_servico_materiais(*, produto:produtos(id, nome, unidade, estoque_atual)),
      cliente:clientes(*, enderecos(*))
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null

  return data as unknown as OrdemServicoComDetalhes
}
