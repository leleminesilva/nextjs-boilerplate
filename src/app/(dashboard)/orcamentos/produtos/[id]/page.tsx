import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getProdutoOrcamento } from '@/features/orcamentos/services/produtos-orcamento.service'
import { atualizarProdutoOrcamento } from '@/features/orcamentos/actions'
import { ProdutoOrcamentoForm } from '@/features/orcamentos/components/ProdutoOrcamentoForm'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditarProdutoOrcamentoPage({ params }: Props) {
  const { id } = await params
  const { data, error } = await getProdutoOrcamento(id)

  if (error || !data) notFound()

  const action = atualizarProdutoOrcamento.bind(null, id)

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
        <h1 className="text-2xl font-bold text-gray-900">{data.nome}</h1>
        <p className="text-sm text-gray-500 mt-1">Editar produto do catálogo</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ProdutoOrcamentoForm produto={data} action={action} />
      </div>
    </div>
  )
}
