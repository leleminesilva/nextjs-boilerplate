import type {
  OrdemServicoRow,
  OrdemServicoItemRow,
  OrdemServicoMaterialRow,
  ClienteRow,
  EnderecoRow,
} from '@/types/supabase'

// ── Status ────────────────────────────────────────────────────

export type StatusOS =
  | 'aberta'
  | 'agendada'
  | 'em_execucao'
  | 'pronta_para_saida'
  | 'concluida'
  | 'cancelada'

export const STATUS_OS_LABEL: Record<StatusOS, string> = {
  aberta:            'Aberta',
  agendada:          'Agendada',
  em_execucao:       'Em Execução',
  pronta_para_saida: 'Pronta para Saída',
  concluida:         'Concluída',
  cancelada:         'Cancelada',
}

export const STATUS_OS_COLOR: Record<StatusOS, string> = {
  aberta:            'bg-blue-100 text-blue-800',
  agendada:          'bg-yellow-100 text-yellow-800',
  em_execucao:       'bg-orange-100 text-orange-800',
  pronta_para_saida: 'bg-purple-100 text-purple-800',
  concluida:         'bg-green-100 text-green-800',
  cancelada:         'bg-red-100 text-red-800',
}

export const OS_TRANSITIONS: Record<StatusOS, StatusOS[]> = {
  aberta:            ['agendada', 'cancelada'],
  agendada:          ['em_execucao', 'cancelada'],
  em_execucao:       ['pronta_para_saida', 'cancelada'],
  pronta_para_saida: [],
  concluida:         [],
  cancelada:         [],
}

// ── Tipos compostos ───────────────────────────────────────────

export type OrdemServicoMaterialComProduto = OrdemServicoMaterialRow & {
  produto: {
    id: string
    nome: string
    unidade: string
    estoque_atual: number
  }
}

export type OrdemServicoComDetalhes = OrdemServicoRow & {
  itens: OrdemServicoItemRow[]
  materiais: OrdemServicoMaterialComProduto[]
  cliente: ClienteRow & { enderecos: EnderecoRow[] }
  concluida_por_usuario: { nome: string } | null
}

export type OrdemServicoListItem = Pick<
  OrdemServicoRow,
  'id' | 'numero' | 'status' | 'data_instalacao' | 'created_at'
> & {
  cliente: { nome: string } | null
}

// ── ActionResult (shared) ─────────────────────────────────────

export type ActionResult = {
  success?: boolean
  error?: string
  id?: string
}
