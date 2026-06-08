import type { PendenciaRow } from '@/types/supabase'

export type { PendenciaRow }

export type TipoPendencia =
  | 'orcamento_aprovado'
  | 'pedido_fabrica'
  | 'material_recebido'
  | 'agendamento_instalacao'

export type Pendencia = PendenciaRow

export const TIPO_PENDENCIA_LABEL: Record<TipoPendencia, string> = {
  orcamento_aprovado:     'Orçamento aprovado',
  pedido_fabrica:         'Pedido para fábrica',
  material_recebido:      'Material recebido',
  agendamento_instalacao: 'Agendamento de instalação',
}

export const TIPO_PENDENCIA_COLOR: Record<TipoPendencia, string> = {
  orcamento_aprovado:     'bg-green-100 text-green-800',
  pedido_fabrica:         'bg-blue-100 text-blue-800',
  material_recebido:      'bg-indigo-100 text-indigo-800',
  agendamento_instalacao: 'bg-orange-100 text-orange-800',
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null
