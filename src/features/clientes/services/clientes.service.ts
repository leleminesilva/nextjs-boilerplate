import { createClient } from '@/lib/supabase/server'

export type GetClientesParams = {
  search?: string
  page?: number
  pageSize?: number
  ativo?: boolean
}

export async function getClientes(params: GetClientesParams = {}) {
  const { search = '', page = 1, pageSize = 20, ativo } = params
  const supabase = await createClient()
  const offset = (page - 1) * pageSize

  let query = supabase
    .from('clientes')
    .select('*', { count: 'exact' })
    .order('nome')
    .range(offset, offset + pageSize - 1)

  if (search.trim()) {
    query = query.or(
      `nome.ilike.%${search}%,cpf_cnpj.ilike.%${search}%,email.ilike.%${search}%,telefone.ilike.%${search}%`
    )
  }

  if (ativo !== undefined) {
    query = query.eq('ativo', ativo)
  }

  return query
}

export async function getCliente(id: string) {
  const supabase = await createClient()
  return supabase
    .from('clientes')
    .select('*, enderecos(*)')
    .eq('id', id)
    .single()
}
