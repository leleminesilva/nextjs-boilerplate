'use server'

import { createClient } from '@/lib/supabase/server'
import { getJornada } from './jornada.service'
import { calcularSaldo } from '../types'
import type { JornadaDia, PontoRow } from '../types'

function hojeISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function inicioDaSemana(): string {
  const d = new Date()
  d.setDate(d.getDate() - d.getDay())
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function inicioDoMes(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function haAnoISO(): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function diaSemanaDeData(dataISO: string): number {
  const [y, m, d] = dataISO.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
}

function somarSaldo(pontos: PontoRow[], jornadaMap: Map<number, JornadaDia>): number {
  let total = 0
  for (const p of pontos) {
    if (!p.entrada) continue
    const dia = diaSemanaDeData(p.data)
    const j = jornadaMap.get(dia) ?? null
    total += calcularSaldo(p, j).saldo
  }
  return total
}

export interface BancoDeHorasResumo {
  hoje: number
  semana: number
  mes: number
  acumulado: number
}

export async function getBancoDeHorasResumo(): Promise<BancoDeHorasResumo> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { hoje: 0, semana: 0, mes: 0, acumulado: 0 }

  const hoje   = hojeISO()
  const semana = inicioDaSemana()
  const mes    = inicioDoMes()
  const ano    = haAnoISO()

  const [jornada, { data: pontos }] = await Promise.all([
    getJornada(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('pontos')
      .select('data, entrada, saida_almoco, retorno_almoco, saida')
      .eq('usuario_id', user.id)
      .gte('data', ano)
      .order('data', { ascending: true }),
  ])

  const all = (pontos ?? []) as Pick<PontoRow, 'data' | 'entrada' | 'saida_almoco' | 'retorno_almoco' | 'saida'>[]
  const jornadaMap = new Map<number, JornadaDia>(jornada.map((j) => [j.dia_semana, j]))

  const pontosHoje   = all.filter((p) => p.data === hoje)
  const pontosSemana = all.filter((p) => p.data >= semana  && p.data <= hoje)
  const pontosMes    = all.filter((p) => p.data >= mes     && p.data <= hoje)

  return {
    hoje:      somarSaldo(pontosHoje   as PontoRow[], jornadaMap),
    semana:    somarSaldo(pontosSemana as PontoRow[], jornadaMap),
    mes:       somarSaldo(pontosMes    as PontoRow[], jornadaMap),
    acumulado: somarSaldo(all          as PontoRow[], jornadaMap),
  }
}

export async function getBancoDeHorasEquipe(): Promise<{
  totalPresentes: number
  totalAusentes: number
  atrasosHoje: number
  extrasHoje: number
  bancoTotal: number
}> {
  const supabase = await createClient()
  const hoje = hojeISO()

  const [jornada, { data: usuarios }, { data: pontosHoje }] = await Promise.all([
    getJornada(),
    supabase.from('usuarios').select('id').eq('ativo', true),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('pontos')
      .select('usuario_id, data, entrada, saida_almoco, retorno_almoco, saida')
      .eq('data', hoje),
  ])

  const jornadaMap = new Map<number, JornadaDia>(jornada.map((j) => [j.dia_semana, j]))
  const diaSemana  = new Date().getDay()
  const jornadaHoje = jornadaMap.get(diaSemana)

  const pontos = (pontosHoje ?? []) as PontoRow[]
  const totalUsuarios = (usuarios ?? []).length
  const totalPresentes = pontos.filter((p) => p.entrada).length
  const totalAusentes  = Math.max(0, totalUsuarios - totalPresentes)

  let atrasosHoje = 0
  let extrasHoje  = 0

  for (const p of pontos) {
    if (!p.entrada) continue
    const s = calcularSaldo(p, jornadaHoje ?? null)
    if (s.atraso > 0) atrasosHoje++
    if (s.horasExtras > 0) extrasHoje++
  }

  // banco de horas acumulado da empresa (último mês)
  const inicioMes = inicioDoMes()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: todosPontos } = await (supabase as any)
    .from('pontos')
    .select('data, entrada, saida_almoco, retorno_almoco, saida')
    .gte('data', inicioMes)
    .lte('data', hoje)

  const bancoTotal = somarSaldo((todosPontos ?? []) as PontoRow[], jornadaMap)

  return { totalPresentes, totalAusentes, atrasosHoje, extrasHoje, bancoTotal }
}
