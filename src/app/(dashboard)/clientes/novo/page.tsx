import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { ClienteForm } from '@/features/clientes'

export default function NovoClientePage() {
  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para clientes
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Novo cliente</h1>
        <p className="text-sm text-gray-600 mt-1">Preencha os dados do novo cliente.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ClienteForm />
      </div>
    </div>
  )
}
