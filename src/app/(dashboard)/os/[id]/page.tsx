import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getOrdemServico } from '@/features/os/services/os.service'
import { getProdutosParaSelect } from '@/features/estoque/services/estoque.service'
import { OSStatusBadge } from '@/features/os/components/OSStatusBadge'
import { OSStatusPanel } from '@/features/os/components/OSStatusPanel'
import { MaterialSection } from '@/features/os/components/MaterialSection'
import type { StatusOS, OrdemServicoMaterialComProduto } from '@/features/os/types'
import type { EnderecoRow } from '@/types/supabase'

interface Props {
  params: Promise<{ id: string }>
}

function fmtData(iso: string | null) {
  if (!iso) return null
  return new Intl.DateTimeFormat('pt-BR').format(new Date(iso + 'T00:00:00'))
}

function fmtDataHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function fmtNum(v: number | null) {
  if (v == null) return '—'
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default async function OrdemServicoDetalhePage({ params }: Props) {
  const { id } = await params

  const [os, { data: produtos }] = await Promise.all([
    getOrdemServico(id),
    getProdutosParaSelect(),
  ])

  if (!os) notFound()

  const status       = os.status as StatusOS
  const isEncerrada  = status === 'concluida' || status === 'cancelada'
  const enderecos    = os.cliente?.enderecos ?? []
  const endereco     = enderecos.find((e: EnderecoRow) => e.principal) ?? enderecos[0] ?? null

  return (
    <div className="p-8 max-w-3xl space-y-8">

      {/* Header */}
      <div>
        <Link
          href="/os"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para ordens de serviço
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              OS <span className="font-mono">#{String(os.numero).padStart(6, '0')}</span>
            </h1>
            {os.orcamento_id && (
              <p className="text-sm text-gray-500 mt-1">
                Gerada a partir do{' '}
                <Link href={`/orcamentos/${os.orcamento_id}`} className="text-blue-600 hover:underline">
                  orçamento vinculado
                </Link>
              </p>
            )}
          </div>
          <OSStatusBadge status={status} />
        </div>
      </div>

      {/* Cliente + Instalação */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

        {/* Dados do cliente */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-1.5">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Cliente</h2>
          <p className="font-semibold text-gray-900">{os.cliente.nome}</p>
          {os.cliente.telefone && (
            <p className="text-sm text-gray-600">{os.cliente.telefone}</p>
          )}
          {os.cliente.email && (
            <p className="text-sm text-gray-600">{os.cliente.email}</p>
          )}
          {endereco && (
            <div className="pt-1 text-sm text-gray-500 space-y-0.5">
              <p>
                {[endereco.logradouro, endereco.numero, endereco.complemento]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              {endereco.bairro && <p>{endereco.bairro}</p>}
              <p>
                {endereco.cidade}/{endereco.estado}
                {endereco.cep ? ` — ${endereco.cep}` : ''}
              </p>
            </div>
          )}
        </div>

        {/* Dados da instalação */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-1.5">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Instalação</h2>
          <div className="flex items-baseline gap-2">
            <span className="text-sm text-gray-500">Data prevista:</span>
            <span className={`text-sm font-medium ${os.data_instalacao ? 'text-gray-900' : 'text-gray-400'}`}>
              {fmtData(os.data_instalacao) ?? 'Não agendada'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            <OSStatusBadge status={status} size="sm" />
          </div>
        </div>
      </div>

      {/* Itens */}
      {os.itens.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Itens da OS</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Descrição</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-20">L (m)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-20">A (m)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-24">Área (m²)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-16">Qtd</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {os.itens.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-gray-900">{item.descricao}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.largura)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.altura)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">
                    {item.area != null ? fmtNum(item.area) : '—'}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-gray-900">{item.quantidade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Status Panel */}
      {!isEncerrada && (
        <OSStatusPanel osId={id} currentStatus={status} />
      )}

      {/* Materiais */}
      <MaterialSection
        osId={id}
        status={status}
        materiais={os.materiais as OrdemServicoMaterialComProduto[]}
        produtos={produtos ?? []}
      />

      {/* Observações */}
      {os.observacoes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">Observações</h2>
          <p className="text-sm text-gray-600 whitespace-pre-line">{os.observacoes}</p>
        </div>
      )}

      {/* Histórico operacional */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
          Histórico operacional
        </h2>
        <dl className="space-y-2 text-sm">
          <div className="flex gap-3">
            <dt className="text-gray-500 w-40 shrink-0">Criada em:</dt>
            <dd className="text-gray-900">{fmtDataHora(os.created_at)}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-gray-500 w-40 shrink-0">Última atualização:</dt>
            <dd className="text-gray-900">{fmtDataHora(os.updated_at)}</dd>
          </div>
          {os.concluida_em && (
            <>
              <div className="flex gap-3 pt-2 border-t border-gray-200">
                <dt className="text-gray-500 w-40 shrink-0">Concluída por:</dt>
                <dd className="text-gray-900 font-medium">
                  {os.concluida_por_usuario?.nome ?? 'Usuário desconhecido'}
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="text-gray-500 w-40 shrink-0">Concluída em:</dt>
                <dd className="text-gray-900">{fmtDataHora(os.concluida_em)}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

    </div>
  )
}
