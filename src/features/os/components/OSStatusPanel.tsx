'use client'

import { useTransition, useState } from 'react'
import { atualizarStatusOS, concluirOS } from '../actions'
import type { StatusOS } from '../types'
import { STATUS_OS_LABEL, STATUS_OS_COLOR, OS_TRANSITIONS } from '../types'

interface Props {
  osId: string
  currentStatus: StatusOS
}

export function OSStatusPanel({ osId, currentStatus }: Props) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const nextStatuses = OS_TRANSITIONS[currentStatus]
  const isEncerrada  = currentStatus === 'concluida' || currentStatus === 'cancelada'

  if (isEncerrada) return null

  function handleTransition(status: StatusOS) {
    setError(null)
    startTransition(async () => {
      const result = await atualizarStatusOS(osId, status)
      if (result?.error) setError(result.error)
    })
  }

  function handleConcluir() {
    setError(null)
    startTransition(async () => {
      const result = await concluirOS(osId)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 space-y-3">
      <p className="text-sm font-medium text-gray-700">Alterar status</p>

      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((s) => (
          <button
            key={s}
            type="button"
            disabled={isPending}
            onClick={() => handleTransition(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-50 ${STATUS_OS_COLOR[s]}`}
          >
            {isPending ? '…' : `→ ${STATUS_OS_LABEL[s]}`}
          </button>
        ))}
      </div>

      {currentStatus === 'pronta_para_saida' && (
        <div className="border border-green-200 rounded-lg bg-green-50 p-4 space-y-3">
          <p className="text-sm font-semibold text-green-800">Confirmar saída de materiais</p>
          <p className="text-xs text-green-700">
            Esta ação baixará o estoque de todos os materiais vinculados e não pode ser desfeita.
            Certifique-se de que os materiais foram realmente separados para saída.
          </p>
          <button
            type="button"
            disabled={isPending}
            onClick={handleConcluir}
            className="rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white hover:bg-green-800 transition-colors disabled:opacity-50"
          >
            {isPending ? 'Processando…' : 'Confirmar saída de materiais'}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  )
}
