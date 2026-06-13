import type { JornadaDia, PontoRow, StatusOcorrencia } from '../types'
import { calcularSaldo, calcularHorasTrabalhadas, timeToMinutos } from '../types'

// ── Tipos ─────────────────────────────────────────────────────

export interface EspelhoLinha {
  data: string
  diaSemana: number
  fimDeSemana: boolean
  diaUtil: boolean
  presente: boolean
  entrada: string | null
  saidaAlmoco: string | null
  retornoAlmoco: string | null
  saida: string | null
  horasTrabalhadasMin: number
  horasPrevistasMin: number
  atrasoMin: number
  extrasMin: number
  deficitMin: number
  saldoMin: number
  saidaAntecipadaMin: number
  observacao: string | null
  statusOcorrencia: StatusOcorrencia
}

export interface PeriodoResumo {
  diasUteis: number
  diasTrabalhados: number
  diasFalta: number
  horasPrevistasMin: number
  horasTrabalhadasMin: number
  extrasMin: number
  deficitMin: number
  bancoMin: number
  numAtrasos: number
  totalAtrasoMin: number
  numSaidasAntecipadas: number
  totalSaidaAntecipadaMin: number
  totalAdicionais: number
}

export interface ResumoPorUsuario {
  uid: string
  nome: string
  cargo: string
  diasTrabalhados: number
  horasPrevistasMin: number
  horasTrabalhadasMin: number
  extrasMin: number
  deficitMin: number
  bancoMin: number
  numAtrasos: number
  totalAtrasoMin: number
  numSaidasAntecipadas: number
  ocorrencias: number
  totalAdicionais: number
}

// ── Helpers ───────────────────────────────────────────────────

export function diaSemanaDeData(dataISO: string): number {
  const [y, m, d] = dataISO.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
}

export function getDiasNoPeriodo(de: string, ate: string): string[] {
  const dias: string[] = []
  const [sy, sm, sd] = de.split('-').map(Number)
  const [ey, em, ed] = ate.split('-').map(Number)
  const inicio  = new Date(sy, sm - 1, sd)
  const fim     = new Date(ey, em - 1, ed)
  const current = new Date(inicio)
  while (current <= fim) {
    const y = current.getFullYear()
    const m = String(current.getMonth() + 1).padStart(2, '0')
    const d = String(current.getDate()).padStart(2, '0')
    dias.push(`${y}-${m}-${d}`)
    current.setDate(current.getDate() + 1)
  }
  return dias
}

function jornadaPrevistaMin(jornada: JornadaDia | null): number {
  if (!jornada?.ativo) return 0
  const p1 = timeToMinutos(jornada.saida_1) - timeToMinutos(jornada.entrada_1)
  const p2 = timeToMinutos(jornada.saida_2) - timeToMinutos(jornada.entrada_2)
  return Math.max(0, p1) + Math.max(0, p2)
}

// ── Geração do espelho ────────────────────────────────────────

export function gerarEspelho(
  dias: string[],
  pontosPorData: Map<string, PontoRow>,
  jornadaMap: Map<number, JornadaDia>
): EspelhoLinha[] {
  return dias.map((data) => {
    const diaSemana  = diaSemanaDeData(data)
    const jornada    = jornadaMap.get(diaSemana) ?? null
    const diaUtil    = jornada?.ativo ?? false
    const fimDeSemana = diaSemana === 0 || diaSemana === 6
    const ponto      = pontosPorData.get(data) ?? null

    if (!ponto?.entrada) {
      const prev = jornadaPrevistaMin(jornada)
      return {
        data, diaSemana, fimDeSemana, diaUtil, presente: false,
        entrada: null, saidaAlmoco: null, retornoAlmoco: null, saida: null,
        horasTrabalhadasMin: 0,
        horasPrevistasMin:   prev,
        atrasoMin:           0,
        extrasMin:           0,
        deficitMin:          diaUtil ? prev : 0,
        saldoMin:            diaUtil ? -prev : 0,
        saidaAntecipadaMin:  0,
        observacao:          ponto?.observacao ?? null,
        statusOcorrencia:    ponto?.status_ocorrencia ?? 'nenhuma',
      }
    }

    const horasTrab = calcularHorasTrabalhadas(ponto)
    const s         = calcularSaldo(ponto, jornada)
    return {
      data, diaSemana, fimDeSemana, diaUtil, presente: true,
      entrada:        ponto.entrada,
      saidaAlmoco:    ponto.saida_almoco,
      retornoAlmoco:  ponto.retorno_almoco,
      saida:          ponto.saida,
      horasTrabalhadasMin: Math.round(horasTrab * 60),
      horasPrevistasMin:   Math.round(s.horasPrevistas * 60),
      atrasoMin:           Math.round(s.atraso * 60),
      extrasMin:           Math.round(s.horasExtras * 60),
      deficitMin:          Math.round(s.deficit * 60),
      saldoMin:            Math.round(s.saldo * 60),
      saidaAntecipadaMin:  Math.round(s.saidaAntecipada * 60),
      observacao:          ponto.observacao,
      statusOcorrencia:    ponto.status_ocorrencia,
    }
  })
}

// ── Resumo do período ─────────────────────────────────────────

export function gerarResumo(linhas: EspelhoLinha[], totalAdicionais: number): PeriodoResumo {
  const diasUteis        = linhas.filter((l) => l.diaUtil).length
  const diasTrabalhados  = linhas.filter((l) => l.presente).length
  const diasFalta        = linhas.filter((l) => l.diaUtil && !l.presente).length
  const horasPrevistasMin   = linhas.filter((l) => l.diaUtil).reduce((a, l) => a + l.horasPrevistasMin, 0)
  const horasTrabalhadasMin = linhas.reduce((a, l) => a + l.horasTrabalhadasMin, 0)
  const extrasMin           = linhas.reduce((a, l) => a + l.extrasMin, 0)
  const deficitMin          = linhas.reduce((a, l) => a + l.deficitMin, 0)
  const bancoMin            = linhas.reduce((a, l) => a + l.saldoMin, 0)
  const numAtrasos          = linhas.filter((l) => l.atrasoMin > 0).length
  const totalAtrasoMin      = linhas.reduce((a, l) => a + l.atrasoMin, 0)
  const numSaidasAntecipadas        = linhas.filter((l) => l.saidaAntecipadaMin > 0).length
  const totalSaidaAntecipadaMin     = linhas.reduce((a, l) => a + l.saidaAntecipadaMin, 0)

  return {
    diasUteis, diasTrabalhados, diasFalta,
    horasPrevistasMin, horasTrabalhadasMin,
    extrasMin, deficitMin, bancoMin,
    numAtrasos, totalAtrasoMin,
    numSaidasAntecipadas, totalSaidaAntecipadaMin,
    totalAdicionais,
  }
}

// ── Resumo por funcionário ────────────────────────────────────

export function gerarResumoEquipe(
  usuarios: { id: string; nome: string; cargo: string }[],
  pontos: (PontoRow & { usuario?: { id: string; nome: string; cargo: string } })[],
  adicionais: { usuario_id: string }[],
  jornadaMap: Map<number, JornadaDia>,
  dias: string[]
): ResumoPorUsuario[] {
  return usuarios.map((u) => {
    const pontosPorData = new Map<string, PontoRow>()
    for (const p of pontos) {
      if (p.usuario_id === u.id) pontosPorData.set(p.data, p)
    }
    const linhas = gerarEspelho(dias, pontosPorData, jornadaMap)
    const resumo = gerarResumo(linhas, adicionais.filter((a) => a.usuario_id === u.id).length)

    return {
      uid:                  u.id,
      nome:                 u.nome,
      cargo:                u.cargo,
      diasTrabalhados:      resumo.diasTrabalhados,
      horasPrevistasMin:    resumo.horasPrevistasMin,
      horasTrabalhadasMin:  resumo.horasTrabalhadasMin,
      extrasMin:            resumo.extrasMin,
      deficitMin:           resumo.deficitMin,
      bancoMin:             resumo.bancoMin,
      numAtrasos:           resumo.numAtrasos,
      totalAtrasoMin:       resumo.totalAtrasoMin,
      numSaidasAntecipadas: resumo.numSaidasAntecipadas,
      ocorrencias:          pontos.filter((p) => p.usuario_id === u.id && p.status_ocorrencia !== 'nenhuma').length,
      totalAdicionais:      resumo.totalAdicionais,
    }
  })
}

// ── Formatação ────────────────────────────────────────────────

export function fmtDataAbrev(dataISO: string): string {
  const [, m, d] = dataISO.split('-')
  return `${d}/${m}`
}

export function fmtDataLong(dataISO: string): string {
  const [y, mo, d] = dataISO.split('-').map(Number)
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(y, mo - 1, d))
}

const DIA_ABREV: Record<number, string> = { 0: 'Dom', 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sáb' }
export function fmtDiaSemana(n: number): string { return DIA_ABREV[n] ?? '' }

export function fmtMin(min: number): string {
  if (min <= 0) return '—'
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
}

export function fmtMinSaldo(min: number): string {
  const abs = Math.abs(min)
  const h   = Math.floor(abs / 60)
  const m   = abs % 60
  const str = `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
  return min >= 0 ? `+${str}` : `-${str}`
}

export function fmtHoraISO(iso: string | null): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

export const STATUS_OC_LABEL: Record<StatusOcorrencia, string> = {
  nenhuma:  '—',
  pendente: 'Pendente',
  aprovada: 'Aprovado',
  rejeitada:'Rejeitado',
}
export const STATUS_OC_COLOR: Record<StatusOcorrencia, string> = {
  nenhuma:  'text-gray-400',
  pendente: 'text-amber-600',
  aprovada: 'text-green-600',
  rejeitada:'text-red-600',
}
