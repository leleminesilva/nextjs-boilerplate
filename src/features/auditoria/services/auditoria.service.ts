import { createClient } from '@/lib/supabase/server'

export type GetAuditoriaParams = {
  entidade?: string
  acao?: string
  search?: string
  page?: number
  pageSize?: number
}

export type AuditoriaComUsuario = {
  id: string
  entidade: string
  entidade_id: string | null
  acao: string
  descricao: string | null
  created_at: string
  usuarios: { nome: string; email: string } | null
}

export async function getAuditoria(params: GetAuditoriaParams = {}): Promise<{
  data: AuditoriaComUsuario[]
  count: number
  error: string | null
}> {
  const { entidade, acao, search = '', page = 1, pageSize = 30 } = params
  const supabase = await createClient()
  const offset = (page - 1) * pageSize

  let query = supabase
    .from('auditoria')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + pageSize - 1)

  if (entidade) query = query.eq('entidade', entidade)
  if (acao)     query = query.eq('acao', acao)
  if (search.trim()) query = query.ilike('descricao', `%${search}%`)

  const { data: rows, count, error } = await query

  if (error || !rows) return { data: [], count: 0, error: error?.message ?? null }

  // Fetch usuario names for rows that have usuario_id
  const userIds = [...new Set(rows.map((r) => r.usuario_id).filter(Boolean) as string[])]
  let userMap: Record<string, { nome: string; email: string }> = {}

  if (userIds.length > 0) {
    const { data: users } = await supabase
      .from('usuarios')
      .select('id, nome, email')
      .in('id', userIds)

    userMap = Object.fromEntries((users ?? []).map((u) => [u.id, { nome: u.nome, email: u.email }]))
  }

  const data: AuditoriaComUsuario[] = rows.map((r) => ({
    id:          r.id,
    entidade:    r.entidade,
    entidade_id: r.entidade_id,
    acao:        r.acao,
    descricao:   r.descricao,
    created_at:  r.created_at,
    usuarios:    r.usuario_id ? (userMap[r.usuario_id] ?? null) : null,
  }))

  return { data, count: count ?? 0, error: null }
}

export async function getEntidadesDisponiveis() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('auditoria')
    .select('entidade')
    .order('entidade')

  if (!data) return []
  return [...new Set(data.map((r) => r.entidade))]
}
