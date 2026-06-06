import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, AlertTriangle } from 'lucide-react'
import { getProduto } from '@/features/estoque/services/estoque.service'
import { ProdutoForm } from '@/features/estoque/components/ProdutoForm'
import type { ProdutoRow } from '@/features/estoque/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProdutoDetalhePage({ params }: Props) {
  const { id } = await params
  const { data, error } = await getProduto(id)

  if (error || !data) notFound()

  const produto = data as ProdutoRow
  const baixo   = Number(produto.estoque_atual) <= Number(produto.estoque_minimo)

  return (
    <div className="p-8 max-w-2xl space-y-8">
      <div>
        <Link href="/estoque?tab=produtos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para produtos
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{produto.nome}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Estoque atual: <strong>{Number(produto.estoque_atual).toLocaleString('pt-BR')} {produto.unidade}</strong>
            </p>
          </div>
          {baixo && produto.ativo && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-700">
              <AlertTriangle size={13} />
              Estoque baixo
            </span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">Editar produto</h2>
          <Link href={`/estoque/movimentacoes/nova?produto=${produto.id}`}
            className="text-sm text-blue-600 hover:underline font-medium">
            Registrar movimentação
          </Link>
        </div>
        <ProdutoForm produto={produto} />
      </div>
    </div>
  )
}
