import { createClient } from '@/lib/supabase/server'
import type { OrcamentoStatus } from '../types'

export type GetOrcamentosParams = {
  search?: string
  status?: string
  page?: number
  pageSize?: number
}

export async function getOrcamentos(params: GetOrcamentosParams = {}) {
  const { search = '', status, page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset = (page - 1) * pageSize

  let query = supabase
    .from('orcamentos')
    .select('*, cliente:clientes(id, nome)', { count: 'exact' })
    .order('numero', { ascending: false })
    .range(offset, offset + pageSize - 1)

  if (status && status !== 'todos') {
    query = query.eq('status', status as OrcamentoStatus)
  }

  if (search.trim()) {
    query = query.ilike('clientes.nome', `%${search}%`)
  }

  return query
}

export async function getOrcamento(id: string) {
  const supabase = await createClient()
  return supabase
    .from('orcamentos')
    .select('*, cliente:clientes(id, nome, tipo, cpf_cnpj), itens:orcamento_itens(*)')
    .eq('id', id)
    .single()
}

export async function getClientesParaSelect() {
  const supabase = await createClient()
  return supabase
    .from('clientes')
    .select('id, nome, tipo')
    .eq('ativo', true)
    .order('nome')
}
