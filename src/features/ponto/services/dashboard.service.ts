'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { PontoComUsuario, JornadaDia } from '../types'
import { timeToMinutos, calcularSaldo } from '../types'
import { getJornada } from './jornada.service'
import {
  getDiasNoPeriodo, gerarEspelho, gerarResumo,
} from '../utils/relatorio.utils'

// ── Tipos exportados ──────────────────────────────────────────────────────────

export type StatusColaborador =
  | 'trabalhando'
  | 'em_almoco'
  | 'almoco_longo'
  | 'retornando'
  | 'encerrado'
  | 'ausente'
  | 'atrasado'
  | 'folga'

export interface ColaboradorStatus {
  id: string
  nome: string
  cargo: string
  equipeNome: string | null
  equipeId: string | null
  status: StatusColaborador
  ultimoRegistroEm: string | null
  localUltimoRegistro: string | null
  latitude: number | null
  longitude: number | null
  atrasoMin: number
  minutosEmAlmoco: number | null
  extrasMin: number
  ponto: PontoComUsuario | null
}

export interface AlertaRH {
  tipo: 'sem_entrada' | 'atrasado' | 'sem_retorno_almoco' | 'jornada_excedida' | 'sem_saida'
  nomeColaborador: string
  usuarioId: string
  descricao: string
  tempoDecorridoMin: number
  gravidade: 'info' | 'warning' | 'danger'
}

export interface EquipeStatusDash {
  id: string
  nome: string
  totalMembros: number
  presentes: number
  ausentes: number
  atrasados: number
  emAlmoco: number
  encerrados: number
}

export interface BancoHorasItem {
  uid: string
  nome: string
  cargo: string
  bancoMin: number
  extrasMin: number
  deficitMin: number
}

export interface PresencaDiaria {
  data: string
  label: string
  presentes: number
  total: number
  pct: number
}

export interface DashboardData {
  colaboradores: ColaboradorStatus[]
  alertas: AlertaRH[]
  equipesStatus: EquipeStatusDash[]
  ocorrenciasPendentes: PontoComUsuario[]
  bancoHorasRanking: BancoHorasItem[]
  presencaSemanal: PresencaDiaria[]
  stats: {
    totalAtivos: number
    presentesHoje: number
    ausentesHoje: number
    emAlmocoHoje: number
    atrasadosHoje: number
    encerradosHoje: number
    extrasHojeMin: number
    bancoGeralMin: number
    ocorrenciasPendentes: number
  }
  atualizadoEm: string
}

// ── Helpers internos ──────────────────────────────────────────────────────────

function hojeISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function inicioDoMes(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function inicioSemana(): string {
  const d = new Date()
  d.setDate(d.getDate() - 6)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function nowMinutos(): number {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

function minutosSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000))
}

function fmtMin(min: number): string {
  const h = Math.floor(Math.abs(min) / 60)
  const m = Math.abs(min) % 60
  return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
}

function diaSemanaAbrev(n: number): string {
  return ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][n] ?? ''
}

function fmtDataAbrev(iso: string): string {
  const [, m, d] = iso.split('-')
  return `${d}/${m}`
}

// ── Cálculo de status ─────────────────────────────────────────────────────────

function calcularStatus(
  ponto: PontoComUsuario | null,
  jornadaHoje: JornadaDia | null,
  nowMin: number
): { status: StatusColaborador; atrasoMin: number; minutosEmAlmoco: number | null } {

  // Encerrado — saiu do trabalho
  if (ponto?.saida) return { status: 'encerrado', atrasoMin: 0, minutosEmAlmoco: null }

  // Em almoço ou almoço longo
  if (ponto?.saida_almoco && !ponto.retorno_almoco) {
    const minAlmoco = minutosSince(ponto.saida_almoco)
    return {
      status: minAlmoco > 90 ? 'almoco_longo' : 'em_almoco',
      atrasoMin: 0,
      minutosEmAlmoco: minAlmoco,
    }
  }

  // Retornou do almoço — trabalhando (segunda parte)
  if (ponto?.retorno_almoco && !ponto.saida) {
    return { status: 'retornando', atrasoMin: 0, minutosEmAlmoco: null }
  }

  // Trabalhando (primeira parte do dia)
  if (ponto?.entrada) {
    return { status: 'trabalhando', atrasoMin: 0, minutosEmAlmoco: null }
  }

  // Sem ponto hoje
  if (!jornadaHoje?.ativo) {
    return { status: 'folga', atrasoMin: 0, minutosEmAlmoco: null }
  }

  const entradaMin = timeToMinutos(jornadaHoje.entrada_1)
  const toleranciaMin = 15
  if (nowMin > entradaMin + toleranciaMin) {
    return {
      status: 'atrasado',
      atrasoMin: nowMin - entradaMin,
      minutosEmAlmoco: null,
    }
  }

  return { status: 'ausente', atrasoMin: 0, minutosEmAlmoco: null }
}

// ── Geração de alertas ────────────────────────────────────────────────────────

function gerarAlertas(
  colaboradores: ColaboradorStatus[],
  jornadaHoje: JornadaDia | null,
  nowMin: number
): AlertaRH[] {
  const alertas: AlertaRH[] = []

  const saida2Min = jornadaHoje ? timeToMinutos(jornadaHoje.saida_2) : 0

  for (const c of colaboradores) {
    if (c.status === 'folga') continue

    // Sem entrada / Atrasado
    if (c.status === 'atrasado') {
      alertas.push({
        tipo: 'atrasado',
        nomeColaborador: c.nome,
        usuarioId: c.id,
        descricao: `Deveria ter chegado às ${jornadaHoje?.entrada_1 ?? '??:??'} — ${fmtMin(c.atrasoMin)} de atraso`,
        tempoDecorridoMin: c.atrasoMin,
        gravidade: 'danger',
      })
    }

    if (c.status === 'ausente' && jornadaHoje?.ativo) {
      alertas.push({
        tipo: 'sem_entrada',
        nomeColaborador: c.nome,
        usuarioId: c.id,
        descricao: `Sem registro de entrada hoje`,
        tempoDecorridoMin: 0,
        gravidade: 'warning',
      })
    }

    // Almoço muito longo
    if (c.status === 'almoco_longo' && c.minutosEmAlmoco != null) {
      alertas.push({
        tipo: 'sem_retorno_almoco',
        nomeColaborador: c.nome,
        usuarioId: c.id,
        descricao: `Em almoço há ${fmtMin(c.minutosEmAlmoco)} — sem retorno registrado`,
        tempoDecorridoMin: c.minutosEmAlmoco,
        gravidade: 'warning',
      })
    }

    // Jornada excedida (trabalhando além do horário)
    if (
      (c.status === 'trabalhando' || c.status === 'retornando') &&
      saida2Min > 0 && nowMin > saida2Min + 30 &&
      c.ponto?.entrada
    ) {
      const excedidoMin = nowMin - saida2Min
      alertas.push({
        tipo: 'jornada_excedida',
        nomeColaborador: c.nome,
        usuarioId: c.id,
        descricao: `Trabalhando ${fmtMin(excedidoMin)} além do horário previsto (${jornadaHoje?.saida_2 ?? '??:??'})`,
        tempoDecorridoMin: excedidoMin,
        gravidade: 'info',
      })
    }

    // Sem saída (encerrou o expediente mas não registrou)
    if (
      c.status === 'trabalhando' &&
      saida2Min > 0 && nowMin > saida2Min + 60 &&
      !c.ponto?.saida
    ) {
      alertas.push({
        tipo: 'sem_saida',
        nomeColaborador: c.nome,
        usuarioId: c.id,
        descricao: `Sem registro de saída após ${jornadaHoje?.saida_2 ?? '??:??'}`,
        tempoDecorridoMin: nowMin - saida2Min,
        gravidade: 'info',
      })
    }
  }

  return alertas.sort((a, b) => {
    const order = { danger: 0, warning: 1, info: 2 }
    return order[a.gravidade] - order[b.gravidade]
  })
}

// ── Status das equipes ────────────────────────────────────────────────────────

function calcularEquipesStatus(
  equipes: { id: string; nome: string }[],
  colaboradores: ColaboradorStatus[]
): EquipeStatusDash[] {
  return equipes.map((eq) => {
    const membros = colaboradores.filter((c) => c.equipeId === eq.id)
    return {
      id: eq.id,
      nome: eq.nome,
      totalMembros: membros.length,
      presentes: membros.filter((c) => ['trabalhando', 'retornando', 'em_almoco', 'almoco_longo', 'encerrado'].includes(c.status)).length,
      ausentes: membros.filter((c) => ['ausente', 'atrasado'].includes(c.status)).length,
      atrasados: membros.filter((c) => c.status === 'atrasado').length,
      emAlmoco: membros.filter((c) => ['em_almoco', 'almoco_longo'].includes(c.status)).length,
      encerrados: membros.filter((c) => c.status === 'encerrado').length,
    }
  }).filter((eq) => eq.totalMembros > 0)
}

// ── Função principal ──────────────────────────────────────────────────────────

export async function getDashboardData(equipeId?: string): Promise<DashboardData | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo, empresa_id')
    .eq('id', user.id)
    .single()

  if (!perfil || !['administrador', 'gestor'].includes(perfil.cargo)) return null

  const admin = createAdminClient()
  const hoje = hojeISO()
  const mesInicio = inicioDoMes()
  const semanaInicio = inicioSemana()
  const diaDaSemana = new Date().getDay()
  const nowMin = nowMinutos()

  // ── Fetch paralelo ──────────────────────────────────────────────────────────
  const [
    usuariosRes,
    pontosHojeRes,
    pontosMesRes,
    pontosSemanaRes,
    jornadas,
    equipesRes,
    membrosRes,
    ocorrenciasRes,
  ] = await Promise.all([
    admin.from('usuarios').select('id, nome, cargo').eq('empresa_id', perfil.empresa_id).eq('ativo', true).order('nome'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin as any).from('pontos').select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)').eq('data', hoje).eq('empresa_id', perfil.empresa_id),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin as any).from('pontos').select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)').gte('data', mesInicio).lte('data', hoje).eq('empresa_id', perfil.empresa_id).order('data'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin as any).from('pontos').select('usuario_id, data, entrada').gte('data', semanaInicio).lte('data', hoje).eq('empresa_id', perfil.empresa_id).not('entrada', 'is', null),
    getJornada(),
    admin.from('equipes').select('id, nome').eq('empresa_id', perfil.empresa_id).eq('ativo', true).order('nome'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin as any).from('equipes_membros').select('usuario_id, equipe_id, equipes(id, nome)').eq('empresa_id', perfil.empresa_id),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin as any).from('pontos').select('*, usuario:usuarios!pontos_usuario_id_fkey(id, nome, cargo)').eq('status_ocorrencia', 'pendente').eq('empresa_id', perfil.empresa_id).order('data', { ascending: false }),
  ])

  const todosUsuarios = usuariosRes.data ?? []
  const pontosHoje    = (pontosHojeRes.data ?? []) as PontoComUsuario[]
  const pontosMes     = (pontosMesRes.data ?? []) as PontoComUsuario[]
  const pontosSemana  = (pontosSemanaRes.data ?? []) as { usuario_id: string; data: string; entrada: string | null }[]
  const equipes       = equipesRes.data ?? []
  const membros       = (membrosRes.data ?? []) as { usuario_id: string; equipe_id: string; equipes: { id: string; nome: string } | null }[]
  const ocorrencias   = (ocorrenciasRes.data ?? []) as PontoComUsuario[]

  // Jornada do dia atual
  const jornadaMap = new Map<number, JornadaDia>()
  for (const j of jornadas) jornadaMap.set(j.dia_semana, j)
  const jornadaHoje = jornadaMap.get(diaDaSemana) ?? null

  // Mapa de equipe por usuário
  const usuarioEquipeMap = new Map<string, { id: string; nome: string }>()
  for (const m of membros) {
    if (m.equipes) usuarioEquipeMap.set(m.usuario_id, m.equipes)
  }

  // Filtrar usuários por equipe
  const usuariosFiltrados = equipeId
    ? todosUsuarios.filter((u) => usuarioEquipeMap.get(u.id)?.id === equipeId)
    : todosUsuarios

  // Mapa de pontos por usuário (hoje)
  const pontoHojeMap = new Map<string, PontoComUsuario>()
  for (const p of pontosHoje) pontoHojeMap.set(p.usuario_id, p)

  // ── Status de cada colaborador ──────────────────────────────────────────────
  const colaboradores: ColaboradorStatus[] = usuariosFiltrados.map((u) => {
    const ponto    = pontoHojeMap.get(u.id) ?? null
    const equipe   = usuarioEquipeMap.get(u.id) ?? null
    const { status, atrasoMin, minutosEmAlmoco } = calcularStatus(ponto, jornadaHoje, nowMin)

    // Último registro (cronológico inverso)
    const ultimoRegistroEm =
      ponto?.saida ?? ponto?.retorno_almoco ?? ponto?.saida_almoco ?? ponto?.entrada ?? null

    // Horas extras de hoje (se encerrou)
    let extrasMin = 0
    if (ponto?.entrada) {
      const saldo = calcularSaldo(ponto, jornadaHoje)
      extrasMin = Math.round(Math.max(0, saldo.horasExtras * 60))
    }

    return {
      id: u.id,
      nome: u.nome,
      cargo: u.cargo as string,
      equipeNome: equipe?.nome ?? null,
      equipeId:   equipe?.id   ?? null,
      status,
      ultimoRegistroEm,
      localUltimoRegistro: ponto?.endereco ?? null,
      latitude:  ponto?.latitude  ?? null,
      longitude: ponto?.longitude ?? null,
      atrasoMin,
      minutosEmAlmoco,
      extrasMin,
      ponto,
    }
  })

  // ── Alertas ─────────────────────────────────────────────────────────────────
  const alertas = gerarAlertas(colaboradores, jornadaHoje, nowMin)

  // ── Status das equipes ──────────────────────────────────────────────────────
  const equipesStatus = calcularEquipesStatus(equipes as { id: string; nome: string }[], colaboradores)

  // ── Banco de horas (mês corrente) ───────────────────────────────────────────
  const diasDoMes = getDiasNoPeriodo(mesInicio, hoje)

  const bancoHorasRanking: BancoHorasItem[] = todosUsuarios.map((u) => {
    const pontosPorData = new Map<string, PontoComUsuario>()
    for (const p of pontosMes) {
      if (p.usuario_id === u.id) pontosPorData.set(p.data, p)
    }
    const linhas  = gerarEspelho(diasDoMes, pontosPorData, jornadaMap)
    const resumo  = gerarResumo(linhas, 0)
    return {
      uid: u.id,
      nome: u.nome,
      cargo: u.cargo as string,
      bancoMin:   resumo.bancoMin,
      extrasMin:  resumo.extrasMin,
      deficitMin: resumo.deficitMin,
    }
  }).sort((a, b) => Math.abs(b.bancoMin) - Math.abs(a.bancoMin))

  // ── Presença semanal (últimos 7 dias) ───────────────────────────────────────
  const diasSemana = getDiasNoPeriodo(semanaInicio, hoje)
  const totalAtivos = todosUsuarios.length

  const presencaSemanal: PresencaDiaria[] = diasSemana.map((data) => {
    const diaSem = new Date(data + 'T12:00:00').getDay()
    const jornadaDia = jornadaMap.get(diaSem)
    if (!jornadaDia?.ativo) return null // skip dias sem jornada

    const presentes = new Set(
      pontosSemana.filter((p) => p.data === data && p.entrada).map((p) => p.usuario_id)
    ).size

    return {
      data,
      label: `${fmtDataAbrev(data)} ${diaSemanaAbrev(diaSem)}`,
      presentes,
      total: totalAtivos,
      pct: totalAtivos > 0 ? Math.round((presentes / totalAtivos) * 100) : 0,
    }
  }).filter(Boolean) as PresencaDiaria[]

  // ── Stats gerais ────────────────────────────────────────────────────────────
  const ativos = colaboradores.filter((c) => c.status !== 'folga')
  const presentes = colaboradores.filter((c) =>
    ['trabalhando', 'retornando', 'em_almoco', 'almoco_longo', 'encerrado'].includes(c.status)
  )
  const bancoGeralMin = bancoHorasRanking.reduce((a, r) => a + r.bancoMin, 0)
  const extrasHojeMin = colaboradores.reduce((a, c) => a + c.extrasMin, 0)

  return {
    colaboradores,
    alertas,
    equipesStatus,
    ocorrenciasPendentes: ocorrencias,
    bancoHorasRanking,
    presencaSemanal,
    stats: {
      totalAtivos: ativos.length,
      presentesHoje: presentes.length,
      ausentesHoje: colaboradores.filter((c) => ['ausente', 'atrasado'].includes(c.status)).length,
      emAlmocoHoje: colaboradores.filter((c) => ['em_almoco', 'almoco_longo'].includes(c.status)).length,
      atrasadosHoje: colaboradores.filter((c) => c.status === 'atrasado').length,
      encerradosHoje: colaboradores.filter((c) => c.status === 'encerrado').length,
      extrasHojeMin,
      bancoGeralMin,
      ocorrenciasPendentes: ocorrencias.length,
    },
    atualizadoEm: new Date().toISOString(),
  }
}
