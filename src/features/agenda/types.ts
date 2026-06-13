import type { CompromissoRow, CompromissoStatus, ClienteRow, EquipeRow, EquipeMembroRow } from '@/types/supabase'
import type { StatusOS } from '@/features/os/types'

export type { CompromissoRow, CompromissoStatus, EquipeRow, EquipeMembroRow }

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
  cancelado: 'bg-gray-100 text-gray-600',
}

// ── Agenda Operacional ────────────────────────────────────────

export type EquipeParaSelect = {
  id: string
  nome: string
  ativo: boolean
}

export type EquipeComMembros = EquipeRow & {
  membros: (EquipeMembroRow & { usuario: { id: string; nome: string; cargo: string } })[]
}

export type AgendaInstalacao = {
  osId: string
  numeroOS: number
  clienteId: string
  orcamentoId: string | null
  clienteNome: string
  enderecoResumido: string
  equipeNome: string | null
  equipeId: string | null
  data: string
  horaInicio: string | null
  horaFim: string | null
  status: StatusOS
  atrasada: boolean
}
