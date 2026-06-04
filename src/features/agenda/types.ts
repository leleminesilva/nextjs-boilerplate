import type { CompromissoRow, CompromissoStatus, ClienteRow } from '@/types/supabase'

export type { CompromissoRow, CompromissoStatus }

export type CompromissoComCliente = CompromissoRow & {
  cliente: Pick<ClienteRow, 'id' | 'nome'>
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null

export const STATUS_LABEL: Record<CompromissoStatus, string> = {
  agendado:  'Agendado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
}

export const STATUS_COLOR: Record<CompromissoStatus, string> = {
  agendado:  'bg-blue-50 text-blue-700',
  concluido: 'bg-green-50 text-green-700',
  cancelado: 'bg-gray-100 text-gray-400',
}
