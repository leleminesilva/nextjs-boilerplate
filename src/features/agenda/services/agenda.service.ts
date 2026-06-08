import { createClient } from '@/lib/supabase/server'
import type { CompromissoStatus, AgendaInstalacao, EquipeParaSelect, EquipeComMembros } from '../types'

export type AgendaView = 'hoje' | 'amanha' | 'futuros'

export type GetCompromissosParams = {
  view?: AgendaView
  status?: string
  search?: string
  page?: number
  pageSize?: number
}

export async function getCompromissos(params: GetCompromissosParams = {}) {
  const { view = 'hoje', status, search = '', page = 1, pageSize = 20 } = params
  const supabase = await createClient()
  const offset   = (page - 1) * pageSize

  const now    = new Date()
  const hoje0  = new Date(now); hoje0.setHours(0, 0, 0, 0)
  const hoje1  = new Date(now); hoje1.setHours(23, 59, 59, 999)
  const ama0   = new Date(hoje0); ama0.setDate(ama0.getDate() + 1)
  const ama1   = new Date(hoje1); ama1.setDate(ama1.getDate() + 1)

  let query = supabase
    .from('compromissos')
    .select('*, cliente:clientes(id, nome)', { count: 'exact' })
    .order('data_hora', { ascending: true })
    .range(offset, offset + pageSize - 1)

  if (view === 'hoje') {
    query = query.gte('data_hora', hoje0.toISOString()).lte('data_hora', hoje1.toISOString())
  } else if (view === 'amanha') {
    query = query.gte('data_hora', ama0.toISOString()).lte('data_hora', ama1.toISOString())
  } else {
    query = query.gt('data_hora', ama1.toISOString())
  }

  if (status && status !== 'todos') {
    query = query.eq('status', status as CompromissoStatus)
  }

  if (search.trim()) {
    query = query.or(`titulo.ilike.%${search}%`)
  }

  return query
}

export async function getCompromisso(id: string) {
  const supabase = await createClient()
  return supabase
    .from('compromissos')
    .select('*, cliente:clientes(id, nome)')
    .eq('id', id)
    .single()
}

// ── Instalações Operacionais ──────────────────────────────────

function calcAtrasada(dataISO: string, status: string): boolean {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const dataInst = new Date(dataISO + 'T00:00:00')
  return dataInst < hoje && status !== 'concluida' && status !== 'cancelada'
}

function mapInstalacao(row: Record<string, unknown>): AgendaInstalacao {
  const cliente = row.cliente as { id: string; nome: string; enderecos?: { logradouro: string; numero: string | null; bairro: string | null; principal: boolean }[] } | null
  const enderecos = cliente?.enderecos ?? []
  const end = enderecos.find((e) => e.principal) ?? enderecos[0] ?? null
  const enderecoResumido = end
    ? [end.logradouro, end.numero, end.bairro].filter(Boolean).join(', ')
    : ''
  const equipe = row.equipe as { nome: string } | null
  const data = (row.data_instalacao as string) ?? ''
  const status = row.status as string

  return {
    osId:            row.id as string,
    numeroOS:        row.numero as number,
    clienteId:       row.cliente_id as string,
    orcamentoId:     (row.orcamento_id as string | null) ?? null,
    clienteNome:     cliente?.nome ?? '',
    enderecoResumido,
    equipeNome:      equipe?.nome ?? null,
    equipeId:        (row.equipe_id as string | null) ?? null,
    data,
    horaInicio:      (row.hora_inicio as string | null) ?? null,
    horaFim:         (row.hora_fim as string | null) ?? null,
    status:          status as AgendaInstalacao['status'],
    atrasada:        data ? calcAtrasada(data, status) : false,
  }
}

const INSTALACAO_SELECT = `
  id, numero, cliente_id, orcamento_id, status,
  data_instalacao, hora_inicio, hora_fim, equipe_id,
  cliente:clientes(id, nome, enderecos(logradouro, numero, bairro, principal)),
  equipe:equipes(nome)
`

export async function getInstalacoesDia(data: string): Promise<AgendaInstalacao[]> {
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('ordens_servico')
    .select(INSTALACAO_SELECT)
    .eq('data_instalacao', data)
    .not('status', 'eq', 'cancelada')
    .order('hora_inicio', { ascending: true, nullsFirst: false })

  return (rows ?? []).map((r) => mapInstalacao(r as Record<string, unknown>))
}

export async function getInstalacoesSemana(
  dataInicio: string,
  dataFim: string
): Promise<AgendaInstalacao[]> {
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('ordens_servico')
    .select(INSTALACAO_SELECT)
    .gte('data_instalacao', dataInicio)
    .lte('data_instalacao', dataFim)
    .not('status', 'eq', 'cancelada')
    .order('data_instalacao', { ascending: true })
    .order('hora_inicio', { ascending: true, nullsFirst: false })

  return (rows ?? []).map((r) => mapInstalacao(r as Record<string, unknown>))
}

export async function getInstalacoesDoMes(
  ano: number,
  mes: number
): Promise<AgendaInstalacao[]> {
  const primeiro = `${ano}-${String(mes).padStart(2, '0')}-01`
  const ultimo   = new Date(ano, mes, 0)
  const ultimoStr = `${ano}-${String(mes).padStart(2, '0')}-${String(ultimo.getDate()).padStart(2, '0')}`

  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('ordens_servico')
    .select(INSTALACAO_SELECT)
    .gte('data_instalacao', primeiro)
    .lte('data_instalacao', ultimoStr)
    .not('status', 'eq', 'cancelada')
    .order('data_instalacao', { ascending: true })
    .order('hora_inicio', { ascending: true, nullsFirst: false })

  return (rows ?? []).map((r) => mapInstalacao(r as Record<string, unknown>))
}

// ── Equipes ───────────────────────────────────────────────────

export async function getEquipes() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('equipes')
    .select('*, membros:equipes_membros(count)')
    .order('nome', { ascending: true })
  return data ?? []
}

export async function getEquipesParaSelect(): Promise<EquipeParaSelect[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('equipes')
    .select('id, nome, ativo')
    .eq('ativo', true)
    .order('nome', { ascending: true })
  return (data ?? []) as EquipeParaSelect[]
}

export async function getEquipe(id: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('equipes')
    .select('*')
    .eq('id', id)
    .single()
  return data
}

export async function getEquipeMembros(equipeId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('equipes_membros')
    .select('*, usuario:usuarios(id, nome, cargo)')
    .eq('equipe_id', equipeId)
    .order('created_at', { ascending: true })
  return (data ?? []) as EquipeComMembros['membros']
}

export async function getUsuariosParaEquipe() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('usuarios')
    .select('id, nome, cargo')
    .eq('ativo', true)
    .order('nome', { ascending: true })
  return data ?? []
}
