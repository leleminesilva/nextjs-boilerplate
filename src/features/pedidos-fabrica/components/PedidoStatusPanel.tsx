'use client'

import { useTransition } from 'react'
import { ChevronRight, XCircle } from 'lucide-react'
import { atualizarStatusPedido } from '../actions'
import {
  STATUS_PEDIDO_LABEL,
  STATUS_PEDIDO_COLOR,
  NEXT_STATUS,
  type StatusPedidoFabrica,
} from '../types'

interface Props {
  pedidoId: string
  currentStatus: StatusPedidoFabrica
}

export function PedidoStatusPanel({ pedidoId, currentStatus }: Props) {
  const [isPending, startTransition] = useTransition()

  const nextStatus = NEXT_STATUS[currentStatus]
  const isEncerrado = currentStatus === 'recebido' || currentStatus === 'cancelado'

  function handleAvancar() {
    if (!nextStatus) return
    startTransition(async () => {
      const result = await atualizarStatusPedido(pedidoId, nextStatus)
      if (result && 'error' in result) alert(result.error)
    })
  }

  function handleCancelar() {
    if (!confirm('Cancelar este pedido?')) return
    startTransition(async () => {
      const result = await atualizarStatusPedido(pedidoId, 'cancelado')
      if (result && 'error' in result) alert(result.error)
    })
  }

  if (isEncerrado) return null

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Atualizar Status</h2>

      <div className="flex items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_PEDIDO_COLOR[currentStatus]}`}>
          {STATUS_PEDIDO_LABEL[currentStatus]}
        </span>
        {nextStatus && (
          <>
            <ChevronRight size={14} className="text-gray-400" />
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_PEDIDO_COLOR[nextStatus]}`}>
              {STATUS_PEDIDO_LABEL[nextStatus]}
            </span>
          </>
        )}
      </div>

      <div className="flex gap-3">
        {nextStatus && (
          <button
            onClick={handleAvancar}
            disabled={isPending}
            className="flex-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
          >
            {isPending ? 'Atualizando…' : `Marcar como ${STATUS_PEDIDO_LABEL[nextStatus]}`}
          </button>
        )}
        <button
          onClick={handleCancelar}
          disabled={isPending}
          className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
        >
          <XCircle size={14} />
          Cancelar
        </button>
      </div>
    </div>
  )
}
