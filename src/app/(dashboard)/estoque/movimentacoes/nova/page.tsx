import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getProdutosParaSelect } from '@/features/estoque/services/estoque.service'
import { MovimentacaoForm } from '@/features/estoque/components/MovimentacaoForm'

interface Props {
  searchParams: Promise<{ produto?: string }>
}

export default async function NovaMovimentacaoPage({ searchParams }: Props) {
  const { produto: defaultProdutoId } = await searchParams
  const { data: produtos } = await getProdutosParaSelect()

  return (
    <div className="p-8 max-w-xl">
      <div className="mb-6">
        <Link href="/estoque?tab=movimentacoes"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para movimentações
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nova movimentação</h1>
        <p className="text-sm text-gray-600 mt-1">Registre entradas, saídas ou ajustes de estoque.</p>
      </div>

      {(!produtos || produtos.length === 0) ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Nenhum produto ativo.{' '}
          <Link href="/estoque/produtos/novo" className="font-medium underline">Cadastre um produto</Link>{' '}
          primeiro.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <MovimentacaoForm
            produtos={produtos as { id: string; nome: string; unidade: string; estoque_atual: number }[]}
            defaultProdutoId={defaultProdutoId}
          />
        </div>
      )}
    </div>
  )
}
