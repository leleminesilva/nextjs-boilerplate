import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getPedidoFabrica } from '@/features/pedidos-fabrica'
import {
  STATUS_PEDIDO_LABEL,
  STATUS_PEDIDO_COLOR,
  type StatusPedidoFabrica,
  type PedidoFabricaItemRow,
} from '@/features/pedidos-fabrica/types'
import { PedidoStatusPanel } from '@/features/pedidos-fabrica/components/PedidoStatusPanel'
import { BotaoPDFPedido } from '@/features/pedidos-fabrica/components/BotaoPDFPedido'

interface Props {
  params: Promise<{ id: string }>
}

function fmtNum(v: number | null, d = 3) {
  if (v == null) return '—'
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
}

function fmtDataHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}

export default async function PedidoFabricaDetalhePage({ params }: Props) {
  const { id } = await params
  const pedido = await getPedidoFabrica(id)
  if (!pedido) notFound()

  const status = pedido.status as StatusPedidoFabrica
  const isEncerrado = status === 'recebido' || status === 'cancelado'

  return (
    <div className="p-8 max-w-3xl space-y-8">

      {/* Header */}
      <div>
        <Link
          href="/pedidos-fabrica"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para pedidos
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Pedido <span className="font-mono">#{String(pedido.numero).padStart(6, '0')}</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              OS vinculada:{' '}
              <Link href={`/os/${pedido.ordem_servico_id}`} className="text-blue-600 hover:underline">
                abrir OS
              </Link>
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_PEDIDO_COLOR[status]}`}>
            {STATUS_PEDIDO_LABEL[status]}
          </span>
        </div>
      </div>

      {/* Fornecedor */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Fornecedor</h2>
        <p className="font-semibold text-gray-900 text-lg">{pedido.fornecedor}</p>
      </div>

      {/* Itens */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">
            Itens ({pedido.itens.length})
          </h2>
          <BotaoPDFPedido pedidoId={id} />
        </div>
        {pedido.itens.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-gray-400">Nenhum item neste pedido.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Descrição</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-24">L (m)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-24">A (m)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-28">Área (m²)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-16">Qtd</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pedido.itens.map((item: PedidoFabricaItemRow) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-gray-900">
                    {item.descricao}
                    {item.observacoes && (
                      <span className="block text-xs text-gray-400 mt-0.5">{item.observacoes}</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.largura)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.altura)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.area, 4)}</td>
                  <td className="px-4 py-2 text-right font-medium text-gray-900">{item.quantidade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Panel */}
      {!isEncerrado && (
        <PedidoStatusPanel pedidoId={id} currentStatus={status} />
      )}

      {/* Observações */}
      {pedido.observacoes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">Observações</h2>
          <p className="text-sm text-gray-600 whitespace-pre-line">{pedido.observacoes}</p>
        </div>
      )}

      {/* Histórico */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Histórico</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex gap-3">
            <dt className="text-gray-500 w-36 shrink-0">Criado em:</dt>
            <dd className="text-gray-900">{fmtDataHora(pedido.created_at)}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-gray-500 w-36 shrink-0">Atualizado em:</dt>
            <dd className="text-gray-900">{fmtDataHora(pedido.updated_at)}</dd>
          </div>
        </dl>
      </div>

    </div>
  )
}
