'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { PontoRow, PontoComUsuario, RegistroAdicionalRow, RegistroAdicionalComUsuario } from '../types'

function hojeISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export async function getPontoHoje(): Promise<PontoRow | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('pontos')
    .select('*')
    .eq('usuario_id', user.id)
    .eq('data', hojeISO())
    .single()

  return (data ?? null) as PontoRow | null
}

export async function getPontosEquipeHoje(): Promise<PontoComUsuario[]> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('pontos')
    .select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)')
    .eq('data', hojeISO())
    .order('entrada', { ascending: true })

  return (data ?? []) as PontoComUsuario[]
}

export interface FiltroRelatorio {
  de: string
  ate: string
  usuario_id?: string
  usuario_ids?: string[]
}

export async function getPontosRelatorio(filtro: FiltroRelatorio): Promise<PontoComUsuario[]> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let q = (supabase as any)
    .from('pontos')
    .select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)')
    .gte('data', filtro.de)
    .lte('data', filtro.ate)
    .order('data', { ascending: false })

  if (filtro.usuario_id) {
    q = q.eq('usuario_id', filtro.usuario_id)
  } else if (filtro.usuario_ids && filtro.usuario_ids.length > 0) {
    q = q.in('usuario_id', filtro.usuario_ids)
  }

  const { data } = await q
  return (data ?? []) as PontoComUsuario[]
}

export async function getOcorrenciasPendentes(): Promise<PontoComUsuario[]> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('pontos')
    .select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)')
    .eq('status_ocorrencia', 'pendente')
    .order('data', { ascending: false })

  return (data ?? []) as PontoComUsuario[]
}

export async function getRegistrosAdicionaisHoje(): Promise<RegistroAdicionalRow[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const hoje = hojeISO()
  const inicioDia = `${hoje}T00:00:00.000Z`
  const fimDia    = `${hoje}T23:59:59.999Z`

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('ponto_registros_adicionais')
    .select('*')
    .eq('usuario_id', user.id)
    .gte('registrado_em', inicioDia)
    .lte('registrado_em', fimDia)
    .order('registrado_em', { ascending: true })

  return (data ?? []) as RegistroAdicionalRow[]
}

export async function getRegistrosAdicionaisEquipe(de: string, ate: string): Promise<RegistroAdicionalComUsuario[]> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('ponto_registros_adicionais')
    .select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)')
    .gte('registrado_em', `${de}T00:00:00.000Z`)
    .lte('registrado_em', `${ate}T23:59:59.999Z`)
    .order('registrado_em', { ascending: false })

  return (data ?? []) as RegistroAdicionalComUsuario[]
}

export async function getUsuariosDaEmpresa(equipeId?: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return []

  const admin = createAdminClient()

  if (equipeId) {
    const { data: membros } = await admin
      .from('equipes_membros')
      .select('usuario_id')
      .eq('equipe_id', equipeId)

    const ids = (membros ?? []).map((m) => m.usuario_id as string)
    if (ids.length === 0) return []

    const { data } = await admin
      .from('usuarios')
      .select('id, nome, cargo')
      .eq('empresa_id', perfil.empresa_id)
      .eq('ativo', true)
      .in('id', ids)
      .order('nome')

    return data ?? []
  }

  const { data } = await admin
    .from('usuarios')
    .select('id, nome, cargo')
    .eq('empresa_id', perfil.empresa_id)
    .eq('ativo', true)
    .order('nome')

  return data ?? []
}

export async function getEmpresaDoUsuario(): Promise<{ nome: string; logo_url?: string | null } | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: empresa } = await (supabase as any)
    .from('empresas')
    .select('nome')
    .eq('id', perfil.empresa_id)
    .single()

  return empresa ?? null
}
