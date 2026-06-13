import type {
  OrcamentoRow,
  OrcamentoItemRow,
  OrcamentoStatus,
  ClienteRow,
  ProdutoOrcamentoRow,
} from '@/types/supabase'

export type { OrcamentoRow, OrcamentoItemRow, OrcamentoStatus, ProdutoOrcamentoRow }

export type OrcamentoComItens = OrcamentoRow & {
  itens: OrcamentoItemRow[]
  cliente: Pick<ClienteRow, 'id' | 'nome' | 'tipo' | 'cpf_cnpj'>
}

export type OrcamentoListItem = OrcamentoRow & {
  cliente: Pick<ClienteRow, 'id' | 'nome'>
}

export type ProdutoOrcamentoSelectOption = {
  id: string
  nome: string
  valor_m2: number
  valor_minimo: number
}

export type ItemFormState = {
  localId: string
  // Referência ao catálogo (opcional)
  produto_orcamento_id: string | null
  // Campos m² — strings para controle preciso do input
  largura: string
  altura: string
  area: number | null
  valor_m2: number | null
  // Campos comuns
  descricao: string
  quantidade: number
  // valor_unitario = area × valor_m2 quando dimensões preenchidas; manual caso contrário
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
  cancelado: 'bg-gray-100 text-gray-600',
}
