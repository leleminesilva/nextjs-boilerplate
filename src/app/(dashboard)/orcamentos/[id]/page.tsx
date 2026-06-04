import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getOrcamento } from '@/features/orcamentos/services/orcamentos.service'
import { OrcamentoForm } from '@/features/orcamentos/components/OrcamentoForm'
import { OrcamentoStatusBadge } from '@/features/orcamentos/components/OrcamentoStatusBadge'
import type { OrcamentoComItens, OrcamentoStatus } from '@/features/orcamentos/types'
import { StatusPanel } from './StatusPanel'

interface Props {
  params: Promise<{ id: string }>
}

export default async function OrcamentoDetalhePage({ params }: Props) {
  const { id } = await params
  const { data, error } = await getOrcamento(id)

  if (error || !data) notFound()

  const orcamento = data as unknown as OrcamentoComItens

  return (
    <div className="p-8 max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/orcamentos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para orçamentos
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Orçamento <span className="font-mono">#{orcamento.numero}</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Cliente: {orcamento.cliente.nome}
              {orcamento.cliente.cpf_cnpj && ` · ${orcamento.cliente.cpf_cnpj}`}
            </p>
          </div>
          <OrcamentoStatusBadge status={orcamento.status as OrcamentoStatus} />
        </div>
      </div>

      {/* Status */}
      <StatusPanel orcamentoId={id} currentStatus={orcamento.status as OrcamentoStatus} />

      {/* Edit Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Itens e valores</h2>
        <OrcamentoForm clientes={[]} orcamento={orcamento} />
      </div>
    </div>
  )
}
