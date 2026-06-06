import type { LancamentoRow, LancamentoTipo, LancamentoStatus, ClienteRow } from '@/types/supabase'

export type { LancamentoRow, LancamentoTipo, LancamentoStatus }

export type LancamentoComCliente = LancamentoRow & {
  cliente: Pick<ClienteRow, 'id' | 'nome'> | null
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null

export type FinanceiroTab = 'receber' | 'pagar' | 'fluxo'

export type FluxoCaixaData = {
  entradas: number
  saidas: number
  saldo: number
  aReceber: number
  aPagar: number
}

export const TIPO_LABEL: Record<LancamentoTipo, string> = {
  receita: 'Receita',
  despesa: 'Despesa',
}

export const STATUS_LABEL: Record<LancamentoStatus, string> = {
  aberto:    'Em aberto',
  pago:      'Pago',
  cancelado: 'Cancelado',
}

export const STATUS_COLOR: Record<LancamentoStatus, string> = {
  aberto:    'bg-amber-50 text-amber-700',
  pago:      'bg-green-50 text-green-700',
  cancelado: 'bg-gray-100 text-gray-400',
}
