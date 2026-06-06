import { createClient } from '@/lib/supabase/server'
import type { EstoqueDashboardData, MovimentacaoTipo } from '../types'

export async function getProdutos(params: { search?: string; ativo?: boolean; page?: number; pageSize?: number } = {}) {
  const { search = '', ativo, page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  let query = supabase
    .from('produtos')
    .select('*', { count: 'exact' })
    .order('nome')
    .range(offset, offset + pageSize - 1)

  if (ativo !== undefined) query = query.eq('ativo', ativo)
  if (search.trim())      query = query.ilike('nome', `%${search}%`)

  return query
}

export async function getProduto(id: string) {
  const supabase = await createClient()
  return supabase.from('produtos').select('*').eq('id', id).single()
}

export async function getProdutosParaSelect() {
  const supabase = await createClient()
  return supabase
    .from('produtos')
    .select('id, nome, unidade, estoque_atual')
    .eq('ativo', true)
    .order('nome')
}

export async function getMovimentacoes(params: { produtoId?: string; tipo?: string; page?: number; pageSize?: number } = {}) {
  const { produtoId, tipo, page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  let query = supabase
    .from('movimentacoes_estoque')
    .select('*, produto:produtos(id, nome, unidade)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + pageSize - 1)

  if (produtoId) query = query.eq('produto_id', produtoId)
  if (tipo && tipo !== 'todos') query = query.eq('tipo', tipo as MovimentacaoTipo)

  return query
}

export async function getEstoqueDashboard(): Promise<EstoqueDashboardData> {
  const supabase = await createClient()

  const { data: produtos } = await supabase
    .from('produtos')
    .select('*')
    .eq('ativo', true)

  if (!produtos) return { totalProdutos: 0, totalBaixoEstoque: 0, valorTotalEstoque: 0, produtosBaixoEstoque: [] }

  const baixoEstoque = produtos.filter(p => Number(p.estoque_atual) <= Number(p.estoque_minimo))
  const valorTotal   = produtos.reduce((s, p) => s + Number(p.estoque_atual) * Number(p.valor_custo), 0)

  return {
    totalProdutos:       produtos.length,
    totalBaixoEstoque:   baixoEstoque.length,
    valorTotalEstoque:   valorTotal,
    produtosBaixoEstoque: baixoEstoque,
  }
}
