import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ClipboardList } from 'lucide-react'
import { getOrcamento } from '@/features/orcamentos/services/orcamentos.service'
import { getProdutosOrcamentoParaSelect } from '@/features/orcamentos/services/produtos-orcamento.service'
import { OrcamentoForm } from '@/features/orcamentos/components/OrcamentoForm'
import { OrcamentoStatusBadge } from '@/features/orcamentos/components/OrcamentoStatusBadge'
import { BotaoPDF } from '@/features/orcamentos/components/BotaoPDF'
import { converterOrcamentoEmOS } from '@/features/os/actions'
import type { OrcamentoComItens, OrcamentoStatus } from '@/features/orcamentos/types'
import { StatusPanel } from './StatusPanel'
import { createClient } from '@/lib/supabase/server'

interface Props {
  params: Promise<{ id: string }>
}

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export default async function OrcamentoDetalhePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data, error }, produtosOrcamento, osVinculada] = await Promise.all([
    getOrcamento(id),
    getProdutosOrcamentoParaSelect(),
    supabase.from('ordens_servico').select('id, numero').eq('orcamento_id', id).maybeSingle(),
  ])

  if (error || !data) notFound()

  const orcamento = data as unknown as OrcamentoComItens

  const subtotal    = Number(orcamento.subtotal)
  const instalacao  = Number(orcamento.instalacao  ?? 0)
  const frete       = Number(orcamento.frete        ?? 0)
  const desconto    = Number(orcamento.desconto     ?? 0)
  const total       = Number(orcamento.total)
  const validaDias  = Number(orcamento.validade_dias ?? 15)
  const dataValidade = new Date(
    new Date(orcamento.created_at).getTime() + validaDias * 864e5
  )
  const validadeFormatada = new Intl.DateTimeFormat('pt-BR').format(dataValidade)

  return (
    <div className="p-8 max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/orcamentos"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para orçamentos
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Orçamento <span className="font-mono">#{orcamento.numero}</span>
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Cliente: {orcamento.cliente.nome}
              {orcamento.cliente.cpf_cnpj && ` · ${orcamento.cliente.cpf_cnpj}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <BotaoPDF orcamentoId={id} />
            {orcamento.status === 'aprovado' && !osVinculada.data && (
              <form action={converterOrcamentoEmOS.bind(null, id) as unknown as (fd: FormData) => void}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  <ClipboardList size={15} />
                  Converter em OS
                </button>
              </form>
            )}
            {orcamento.status === 'aprovado' && osVinculada.data && (
              <Link
                href={`/os/${osVinculada.data.id}`}
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
              >
                <ClipboardList size={15} />
                OS #{String(osVinculada.data.numero).padStart(6, '0')} →
              </Link>
            )}
            <OrcamentoStatusBadge status={orcamento.status as OrcamentoStatus} />
          </div>
        </div>
      </div>

      {/* Resumo financeiro */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-1.5">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span>{formatBRL(subtotal)}</span>
        </div>
        {instalacao > 0 && (
          <div className="flex justify-between text-gray-600">
            <span>Instalação</span>
            <span>{formatBRL(instalacao)}</span>
          </div>
        )}
        {frete > 0 && (
          <div className="flex justify-between text-gray-600">
            <span>Frete</span>
            <span>{formatBRL(frete)}</span>
          </div>
        )}
        {desconto > 0 && (
          <div className="flex justify-between text-gray-600">
            <span>Desconto</span>
            <span>- {formatBRL(desconto)}</span>
          </div>
        )}
        <div className="flex justify-between font-semibold text-gray-900 text-base border-t border-gray-200 pt-2 mt-1">
          <span>Total</span>
          <span>{formatBRL(total)}</span>
        </div>
        <div className="flex justify-between text-gray-600 text-xs border-t border-gray-100 pt-2 mt-1">
          <span>Válido até</span>
          <span>{validadeFormatada} ({validaDias} dias)</span>
        </div>
      </div>

      {/* Status */}
      <StatusPanel orcamentoId={id} currentStatus={orcamento.status as OrcamentoStatus} />

      {/* Edit Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Itens e valores</h2>
        <OrcamentoForm
          clientes={[]}
          orcamento={orcamento}
          produtosOrcamento={produtosOrcamento}
        />
      </div>
    </div>
  )
}
