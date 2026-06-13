export type TipoRegistro = 'empresa' | 'obra' | 'cliente' | 'externo'
export type StatusOcorrencia = 'nenhuma' | 'pendente' | 'aprovada' | 'rejeitada'

export interface PontoRow {
  id: string
  empresa_id: string
  usuario_id: string
  data: string
  entrada: string | null
  saida_almoco: string | null
  retorno_almoco: string | null
  saida: string | null
  tipo_registro: TipoRegistro
  latitude: number | null
  longitude: number | null
  endereco: string | null
  precisao: number | null
  navegador: string | null
  dispositivo: string | null
  observacao: string | null
  status_ocorrencia: StatusOcorrencia
  analisado_por: string | null
  analisado_em: string | null
  observacao_gestor: string | null
  created_at: string
  updated_at: string
}

export interface PontoComUsuario extends PontoRow {
  usuario: {
    id: string
    nome: string
    cargo: string
  }
}

export type CampoRegistro = 'entrada' | 'saida_almoco' | 'retorno_almoco' | 'saida'

export type StatusPresenca = 'trabalhando' | 'almoco' | 'fora'

export type ActionResult = { success: true } | { error: string } | null

export const TIPO_REGISTRO_LABEL: Record<TipoRegistro, string> = {
  empresa:  'Empresa',
  obra:     'Obra',
  cliente:  'Cliente',
  externo:  'Externo',
}

export const STATUS_OCORRENCIA_LABEL: Record<StatusOcorrencia, string> = {
  nenhuma:  'Sem ocorrência',
  pendente: 'Pendente',
  aprovada: 'Aprovada',
  rejeitada:'Rejeitada',
}

export const CAMPO_LABEL: Record<CampoRegistro, string> = {
  entrada:        'Entrada',
  saida_almoco:   'Saída para almoço',
  retorno_almoco: 'Retorno do almoço',
  saida:          'Saída final',
}

export function calcularStatusPresenca(ponto: PontoRow | null): StatusPresenca {
  if (!ponto || !ponto.entrada) return 'fora'
  if (ponto.saida) return 'fora'
  if (ponto.saida_almoco && !ponto.retorno_almoco) return 'almoco'
  return 'trabalhando'
}

export function calcularHorasTrabalhadas(ponto: PontoRow): number {
  if (!ponto.entrada) return 0

  const entrada = new Date(ponto.entrada).getTime()
  const agora = Date.now()
  const saida = ponto.saida ? new Date(ponto.saida).getTime() : agora

  let total = saida - entrada

  if (ponto.saida_almoco) {
    const saidaAlmoco = new Date(ponto.saida_almoco).getTime()
    const retornoAlmoco = ponto.retorno_almoco
      ? new Date(ponto.retorno_almoco).getTime()
      : Math.min(saidaAlmoco + 60 * 60 * 1000, agora)
    total -= retornoAlmoco - saidaAlmoco
  }

  return Math.max(0, total / (1000 * 60 * 60))
}

export function proximoCampo(ponto: PontoRow | null): CampoRegistro | null {
  if (!ponto || !ponto.entrada) return 'entrada'
  if (!ponto.saida_almoco) return 'saida_almoco'
  if (!ponto.retorno_almoco) return 'retorno_almoco'
  if (!ponto.saida) return 'saida'
  return null
}

export function fmtHora(iso: string | null): string {
  if (!iso) return '--:--'
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

export interface JornadaDia {
  dia_semana: number
  entrada_1: string | null
  saida_1: string | null
  entrada_2: string | null
  saida_2: string | null
  ativo: boolean
}

export interface SaldoPonto {
  horasPrevistas: number
  horasTrabalhadas: number
  horasExtras: number
  deficit: number
  saldo: number           // positivo = extra, negativo = devendo
  atraso: number          // em horas
  saidaAntecipada: number // em horas
}

export function minutosParaHoras(min: number): number {
  return min / 60
}

export function parseTimeHM(t: string | null): { h: number; m: number } | null {
  if (!t) return null
  const [h, m] = t.split(':').map(Number)
  return { h, m }
}

export function timeToMinutos(t: string | null): number {
  const hm = parseTimeHM(t)
  if (!hm) return 0
  return hm.h * 60 + hm.m
}

export function calcularJornadaPrevista(jornada: JornadaDia): number {
  if (!jornada.ativo) return 0
  const p1 = timeToMinutos(jornada.saida_1) - timeToMinutos(jornada.entrada_1)
  const p2 = timeToMinutos(jornada.saida_2) - timeToMinutos(jornada.entrada_2)
  return Math.max(0, p1) + Math.max(0, p2)
}

export function calcularSaldo(ponto: PontoRow, jornada: JornadaDia | null): SaldoPonto {
  const zero: SaldoPonto = {
    horasPrevistas: 0, horasTrabalhadas: 0, horasExtras: 0,
    deficit: 0, saldo: 0, atraso: 0, saidaAntecipada: 0,
  }
  if (!ponto.entrada) return zero

  const minutosPrevistos = jornada ? calcularJornadaPrevista(jornada) : 0
  const minutosTrabalhados = Math.round(calcularHorasTrabalhadas(ponto) * 60)

  // Atraso = entrada real posterior à prevista
  let atrasoMin = 0
  if (jornada?.entrada_1 && jornada.ativo) {
    const prevMin = timeToMinutos(jornada.entrada_1)
    const realMin = new Date(ponto.entrada).getHours() * 60 + new Date(ponto.entrada).getMinutes()
    atrasoMin = Math.max(0, realMin - prevMin)
  }

  // Saída antecipada = saída real anterior à prevista
  let saidaAntecipadaMin = 0
  if (jornada?.saida_2 && jornada.ativo && ponto.saida) {
    const prevMin = timeToMinutos(jornada.saida_2)
    const realMin = new Date(ponto.saida).getHours() * 60 + new Date(ponto.saida).getMinutes()
    saidaAntecipadaMin = Math.max(0, prevMin - realMin)
  }

  const saldoMin = minutosTrabalhados - minutosPrevistos
  const extrasMin = Math.max(0, saldoMin)
  const deficitMin = Math.max(0, -saldoMin)

  return {
    horasPrevistas:   minutosParaHoras(minutosPrevistos),
    horasTrabalhadas: minutosParaHoras(minutosTrabalhados),
    horasExtras:      minutosParaHoras(extrasMin),
    deficit:          minutosParaHoras(deficitMin),
    saldo:            minutosParaHoras(saldoMin),
    atraso:           minutosParaHoras(atrasoMin),
    saidaAntecipada:  minutosParaHoras(saidaAntecipadaMin),
  }
}

export function fmtSaldo(horas: number): string {
  const abs = Math.abs(horas)
  const h = Math.floor(abs)
  const m = Math.round((abs - h) * 60)
  const str = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  return horas < 0 ? `-${str}` : `+${str}`
}

export const DIA_SEMANA_LABEL: Record<number, string> = {
  0: 'Domingo', 1: 'Segunda', 2: 'Terça', 3: 'Quarta',
  4: 'Quinta',  5: 'Sexta',  6: 'Sábado',
}

export interface RegistroAdicionalRow {
  id: string
  empresa_id: string
  usuario_id: string
  ponto_id: string | null
  registrado_em: string
  latitude: number
  longitude: number
  endereco: string | null
  observacao: string
  created_at: string
  updated_at: string
}

export interface RegistroAdicionalComUsuario extends RegistroAdicionalRow {
  usuario: { id: string; nome: string; cargo: string }
}

export function fmtHoras(horas: number): string {
  const h = Math.floor(horas)
  const m = Math.round((horas - h) * 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
