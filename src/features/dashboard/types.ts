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
