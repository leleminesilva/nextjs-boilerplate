import type { PedidoFabricaRow, PedidoFabricaItemRow, OrdemServicoRow, ClienteRow, EmpresaRow } from '@/types/supabase'

export type { PedidoFabricaRow, PedidoFabricaItemRow }

export type StatusPedidoFabrica =
  | 'aguardando_envio'
  | 'enviado'
  | 'em_producao'
  | 'pronto'
  | 'recebido'
  | 'cancelado'

export const STATUS_PEDIDO_LABEL: Record<StatusPedidoFabrica, string> = {
  aguardando_envio: 'Aguardando envio',
  enviado:          'Enviado',
  em_producao:      'Em produção',
  pronto:           'Pronto',
  recebido:         'Recebido',
  cancelado:        'Cancelado',
}

export const STATUS_PEDIDO_COLOR: Record<StatusPedidoFabrica, string> = {
  aguardando_envio: 'bg-gray-100 text-gray-700',
  enviado:          'bg-blue-100 text-blue-700',
  em_producao:      'bg-amber-100 text-amber-700',
  pronto:           'bg-green-100 text-green-700',
  recebido:         'bg-emerald-100 text-emerald-800',
  cancelado:        'bg-red-100 text-red-700',
}

export const NEXT_STATUS: Partial<Record<StatusPedidoFabrica, StatusPedidoFabrica>> = {
  aguardando_envio: 'enviado',
  enviado:          'em_producao',
  em_producao:      'pronto',
  pronto:           'recebido',
}

export type PedidoComItens = PedidoFabricaRow & {
  itens: PedidoFabricaItemRow[]
}

export type PedidoComOS = PedidoFabricaRow & {
  ordem_servico: Pick<OrdemServicoRow, 'id' | 'numero'> & {
    cliente: Pick<ClienteRow, 'id' | 'nome'>
  }
}

export type PedidoFabricaPDFData = {
  pedido: PedidoFabricaRow
  itens: PedidoFabricaItemRow[]
  os: Pick<OrdemServicoRow, 'id' | 'numero'>
  cliente: Pick<ClienteRow, 'nome' | 'telefone'>
  empresa: EmpresaRow
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null
