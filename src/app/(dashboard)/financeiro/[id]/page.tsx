import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getLancamento } from '@/features/financeiro/services/financeiro.service'
import { LancamentoForm } from '@/features/financeiro/components/LancamentoForm'
import type { LancamentoRow, LancamentoTipo, LancamentoStatus } from '@/features/financeiro/types'
import { TIPO_LABEL, STATUS_LABEL, STATUS_COLOR } from '@/features/financeiro/types'

interface Props {
  params: Promise<{ id: string }>
}

async function getClientesAtivos() {
  const supabase = await createClient()
  const { data } = await supabase.from('clientes').select('id, nome').eq('ativo', true).order('nome')
  return data ?? []
}

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export default async function LancamentoDetalhePage({ params }: Props) {
  const { id } = await params
  const [{ data, error }, clientes] = await Promise.all([
    getLancamento(id),
    getClientesAtivos(),
  ])

  if (error || !data) notFound()

  const lancamento = data as LancamentoRow
  const tipo   = lancamento.tipo   as LancamentoTipo
  const status = lancamento.status as LancamentoStatus
  const backTab = tipo === 'receita' ? 'receber' : 'pagar'

  return (
    <div className="p-8 max-w-2xl space-y-8">
      <div>
        <Link href={`/financeiro?tab=${backTab}`}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para financeiro
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{lancamento.descricao}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {TIPO_LABEL[tipo]} · {formatBRL(Number(lancamento.valor))}
            </p>
          </div>
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLOR[status]}`}>
            {STATUS_LABEL[status]}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Editar lançamento</h2>
        <LancamentoForm clientes={clientes} lancamento={lancamento} />
      </div>
    </div>
  )
}
