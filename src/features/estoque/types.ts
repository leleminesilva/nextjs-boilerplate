import type { ProdutoRow, MovimentacaoRow, MovimentacaoTipo } from '@/types/supabase'

export type { ProdutoRow, MovimentacaoRow, MovimentacaoTipo }

export type MovimentacaoComProduto = MovimentacaoRow & {
  produto: Pick<ProdutoRow, 'id' | 'nome' | 'unidade'>
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null

export type EstoqueTab = 'dashboard' | 'produtos' | 'movimentacoes'

export type EstoqueDashboardData = {
  totalProdutos: number
  totalBaixoEstoque: number
  valorTotalEstoque: number
  produtosBaixoEstoque: ProdutoRow[]
}

export const TIPO_MOV_LABEL: Record<MovimentacaoTipo, string> = {
  entrada: 'Entrada',
  saida:   'Saída',
  ajuste:  'Ajuste',
}

export const TIPO_MOV_COLOR: Record<MovimentacaoTipo, string> = {
  entrada: 'bg-green-50 text-green-700',
  saida:   'bg-red-50   text-red-700',
  ajuste:  'bg-blue-50  text-blue-700',
}

export const UNIDADES = ['un', 'm', 'm²', 'm³', 'kg', 'cx', 'pc', 'rolo', 'folha', 'litro', 'par']
