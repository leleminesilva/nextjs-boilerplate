import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { criarProdutoOrcamento } from '@/features/orcamentos/actions'
import { ProdutoOrcamentoForm } from '@/features/orcamentos/components/ProdutoOrcamentoForm'

export default function NovoProdutoOrcamentoPage() {
  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link
          href="/orcamentos/produtos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para catálogo
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Novo produto</h1>
        <p className="text-sm text-gray-500 mt-1">Cadastre um produto vendido por m².</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ProdutoOrcamentoForm action={criarProdutoOrcamento} />
      </div>
    </div>
  )
}
