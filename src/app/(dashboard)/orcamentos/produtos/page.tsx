import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getProdutosOrcamento } from '@/features/orcamentos/services/produtos-orcamento.service'
import { ProdutoOrcamentoList } from '@/features/orcamentos/components/ProdutoOrcamentoList'

interface Props {
  searchParams: Promise<{ search?: string; ativo?: string; page?: string }>
}

export default async function ProdutosOrcamentoPage({ searchParams }: Props) {
  const sp      = await searchParams
  const search  = sp.search ?? ''
  const ativo   = sp.ativo === 'true' ? true : sp.ativo === 'false' ? false : undefined
  const page    = Math.max(1, parseInt(sp.page ?? '1', 10))
  const pageSize = 20

  const { data, count } = await getProdutosOrcamento({ search, ativo, page, pageSize })

  return (
    <div className="p-8 max-w-4xl space-y-6">
      <div>
        <Link
          href="/orcamentos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para orçamentos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Catálogo de produtos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Produtos vendidos por m² — Box, Janela, Porta, Vidros e similares.
        </p>
      </div>

      <ProdutoOrcamentoList
        produtos={data ?? []}
        total={count ?? 0}
        page={page}
        pageSize={pageSize}
        search={search}
        ativo={ativo}
      />
    </div>
  )
}
