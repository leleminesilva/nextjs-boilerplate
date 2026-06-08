import type { CompromissoComCliente } from '@/features/agenda/types'

export type DashboardClientesData = {
  total: number
}

export type DashboardOrcamentosData = {
  total: number
  aprovados: number
  pendentes: number
}

export type DashboardAgendaData = {
  total: number
  compromissos: CompromissoComCliente[]
}

export type DashboardOperacionalData = {
  instalacoes_hoje: number
  instalacoes_amanha: number
  os_atrasadas: number
  os_concluidas_mes: number
  os_em_execucao_hoje: number
}

export type DashboardPedidosData = {
  aguardando_envio: number
  em_producao: number
  recebidos_hoje: number
  atrasados: number
}
