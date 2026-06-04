import type { OrcamentoRow, OrcamentoItemRow, OrcamentoStatus, ClienteRow } from '@/types/supabase'

export type { OrcamentoRow, OrcamentoItemRow, OrcamentoStatus }

export type OrcamentoComItens = OrcamentoRow & {
  itens: OrcamentoItemRow[]
  cliente: Pick<ClienteRow, 'id' | 'nome' | 'tipo' | 'cpf_cnpj'>
}

export type OrcamentoListItem = OrcamentoRow & {
  cliente: Pick<ClienteRow, 'id' | 'nome'>
}

export type ItemFormState = {
  localId: string
  descricao: string
  quantidade: number
  valor_unitario: number
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null

export const STATUS_LABEL: Record<OrcamentoStatus, string> = {
  rascunho:  'Rascunho',
  enviado:   'Enviado',
  aprovado:  'Aprovado',
  rejeitado: 'Rejeitado',
  cancelado: 'Cancelado',
}

export const STATUS_COLOR: Record<OrcamentoStatus, string> = {
  rascunho:  'bg-gray-100 text-gray-600',
  enviado:   'bg-blue-50 text-blue-700',
  aprovado:  'bg-green-50 text-green-700',
  rejeitado: 'bg-red-50 text-red-700',
  cancelado: 'bg-gray-100 text-gray-400',
}
