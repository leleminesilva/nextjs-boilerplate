import { createClient } from '@/lib/supabase/server'
import type { ProdutoOrcamentoSelectOption } from '../types'

export type GetProdutosOrcamentoParams = {
  search?: string
  ativo?: boolean
  page?: number
  pageSize?: number
}

export async function getProdutosOrcamento(params: GetProdutosOrcamentoParams = {}) {
  const { search = '', ativo, page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  let query = supabase
    .from('produtos_orcamento')
    .select('*', { count: 'exact' })
    .order('nome')
    .range(offset, offset + pageSize - 1)

  if (ativo !== undefined) query = query.eq('ativo', ativo)
  if (search.trim())       query = query.ilike('nome', `%${search}%`)

  return query
}

export async function getProdutoOrcamento(id: string) {
  const supabase = await createClient()
  return supabase
    .from('produtos_orcamento')
    .select('*')
    .eq('id', id)
    .single()
}

export async function getProdutosOrcamentoParaSelect(): Promise<ProdutoOrcamentoSelectOption[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('produtos_orcamento')
    .select('id, nome, valor_m2, valor_minimo')
    .eq('ativo', true)
    .order('nome')
  return (data ?? []) as ProdutoOrcamentoSelectOption[]
}
