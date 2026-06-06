import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { ProdutoForm } from '@/features/estoque/components/ProdutoForm'

export default function NovoProdutoPage() {
  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link href="/estoque?tab=produtos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para produtos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Novo produto</h1>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ProdutoForm />
      </div>
    </div>
  )
}
