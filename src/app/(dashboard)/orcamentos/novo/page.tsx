import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getClientesParaSelect } from '@/features/orcamentos/services/orcamentos.service'
import { getProdutosOrcamentoParaSelect } from '@/features/orcamentos/services/produtos-orcamento.service'
import { OrcamentoForm } from '@/features/orcamentos/components/OrcamentoForm'

export default async function NovoOrcamentoPage() {
  const [{ data: clientes }, produtosOrcamento] = await Promise.all([
    getClientesParaSelect(),
    getProdutosOrcamentoParaSelect(),
  ])

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <Link
          href="/orcamentos"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para orçamentos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Novo orçamento</h1>
        <p className="text-sm text-gray-600 mt-1">Selecione o cliente e adicione os itens.</p>
      </div>

      {(!clientes || clientes.length === 0) ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Nenhum cliente ativo encontrado.{' '}
          <Link href="/clientes/novo" className="font-medium underline">
            Cadastre um cliente
          </Link>{' '}
          antes de criar um orçamento.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <OrcamentoForm clientes={clientes} produtosOrcamento={produtosOrcamento} />
        </div>
      )}
    </div>
  )
}
