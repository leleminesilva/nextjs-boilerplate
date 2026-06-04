'use client'

import { useTransition } from 'react'
import { atualizarStatus } from '@/features/orcamentos/actions'
import type { OrcamentoStatus } from '@/features/orcamentos/types'
import { STATUS_LABEL, STATUS_COLOR } from '@/features/orcamentos/types'

const TRANSITIONS: Record<OrcamentoStatus, OrcamentoStatus[]> = {
  rascunho:  ['enviado', 'cancelado'],
  enviado:   ['aprovado', 'rejeitado', 'cancelado'],
  aprovado:  ['cancelado'],
  rejeitado: ['rascunho'],
  cancelado: [],
}

interface Props {
  orcamentoId: string
  currentStatus: OrcamentoStatus
}

export function StatusPanel({ orcamentoId, currentStatus }: Props) {
  const [isPending, startTransition] = useTransition()
  const nextStatuses = TRANSITIONS[currentStatus]

  if (nextStatuses.length === 0) return null

  function handleTransition(status: OrcamentoStatus) {
    startTransition(async () => {
      await atualizarStatus(orcamentoId, status)
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 px-5 py-4">
      <p className="text-sm font-medium text-gray-700 mb-3">Alterar status</p>
      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((s) => (
          <button
            key={s}
            type="button"
            disabled={isPending}
            onClick={() => handleTransition(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-50 ${STATUS_COLOR[s]}`}
          >
            {isPending ? '…' : `→ ${STATUS_LABEL[s]}`}
          </button>
        ))}
      </div>
    </div>
  )
}
