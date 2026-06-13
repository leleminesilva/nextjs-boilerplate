import { createClient } from '@/lib/supabase/server'
import type { EquipeComDetalhes, EquipeDetalhe, MembroComUsuario, UsuarioParaSelect } from '../types'
import type { CargoEnum } from '@/types/supabase'

export type GetEquipesParams = {
  search?: string
  ativo?: string
}

export async function getEquipes(params: GetEquipesParams = {}): Promise<EquipeComDetalhes[]> {
  const supabase = await createClient()

  let query = supabase
    .from('equipes')
    .select('*, membros:equipes_membros(count)')
    .order('nome', { ascending: true })

  if (params.ativo === 'ativo') query = query.eq('ativo', true)
  else if (params.ativo === 'inativo') query = query.eq('ativo', false)

  if (params.search?.trim()) {
    query = query.ilike('nome', `%${params.search.trim()}%`)
  }

  const { data: equipes } = await query

  if (!equipes || equipes.length === 0) return []

  // Fetch responsaveis separately to avoid TypeScript FK issues
  const responsavelIds = [
    ...new Set(equipes.filter((e) => e.responsavel_id).map((e) => e.responsavel_id as string)),
  ]

  const responsavelMap: Record<string, string> = {}
  if (responsavelIds.length > 0) {
    const { data: users } = await supabase
      .from('usuarios')
      .select('id, nome')
      .in('id', responsavelIds)
    users?.forEach((u) => { responsavelMap[u.id] = u.nome })
  }

  return equipes.map((eq) => ({
    id: eq.id,
    empresa_id: eq.empresa_id,
    nome: eq.nome,
    responsavel_id: eq.responsavel_id,
    ativo: eq.ativo,
    created_at: eq.created_at,
    updated_at: eq.updated_at,
    responsavel: eq.responsavel_id
      ? { id: eq.responsavel_id, nome: responsavelMap[eq.responsavel_id] ?? '—' }
      : null,
    membros_count: (eq.membros as { count: number }[])?.[0]?.count ?? 0,
  }))
}

export async function getEquipe(id: string): Promise<EquipeDetalhe | null> {
  const supabase = await createClient()

  const { data: eq } = await supabase
    .from('equipes')
    .select('*')
    .eq('id', id)
    .single()

  if (!eq) return null

  let responsavel: { id: string; nome: string } | null = null
  if (eq.responsavel_id) {
    const { data: user } = await supabase
      .from('usuarios')
      .select('id, nome')
      .eq('id', eq.responsavel_id)
      .single()
    responsavel = user ?? null
  }

  return { ...eq, responsavel }
}

export async function getMembros(equipeId: string): Promise<MembroComUsuario[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('equipes_membros')
    .select('*, usuario:usuarios(id, nome, cargo)')
    .eq('equipe_id', equipeId)
    .order('created_at', { ascending: true })

  return (data ?? []).map((m) => ({
    id: m.id,
    equipe_id: m.equipe_id,
    usuario_id: m.usuario_id,
    empresa_id: m.empresa_id,
    created_at: m.created_at,
    usuario: m.usuario as { id: string; nome: string; cargo: CargoEnum },
  }))
}

export async function getUsuariosParaSelect(): Promise<UsuarioParaSelect[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('usuarios')
    .select('id, nome, cargo')
    .eq('ativo', true)
    .order('nome', { ascending: true })
  return (data ?? []) as UsuarioParaSelect[]
}
