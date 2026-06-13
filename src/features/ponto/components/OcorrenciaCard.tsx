'use client'

import { useState, useTransition } from 'react'
import { CheckCircle, XCircle, Clock, MessageSquare } from 'lucide-react'
import { analisarOcorrencia } from '../actions'
import type { PontoComUsuario } from '../types'
import { fmtHora } from '../types'

interface Props {
  ponto: PontoComUsuario
}

export function OcorrenciaCard({ ponto }: Props) {
  const [isPending, startTransition] = useTransition()
  const [observacaoGestor, setObservacaoGestor] = useState('')
  const [showObs, setShowObs] = useState(false)

  function handleAnalise(status: 'aprovada' | 'rejeitada') {
    startTransition(async () => {
      await analisarOcorrencia(ponto.id, status, observacaoGestor || undefined)
    })
  }

  const dataFmt = new Intl.DateTimeFormat('pt-BR').format(new Date(ponto.data + 'T00:00:00'))

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">{ponto.usuario.nome}</p>
          <p className="text-xs text-gray-500">{dataFmt}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
          <Clock size={11} />
          Pendente
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
        <div>
          <span className="text-gray-400">Entrada</span>
          <p className="font-medium text-gray-900">{fmtHora(ponto.entrada)}</p>
        </div>
        {ponto.saida_almoco && (
          <div>
            <span className="text-gray-400">Saída almoço</span>
            <p className="font-medium text-gray-900">{fmtHora(ponto.saida_almoco)}</p>
          </div>
        )}
        {ponto.retorno_almoco && (
          <div>
            <span className="text-gray-400">Retorno</span>
            <p className="font-medium text-gray-900">{fmtHora(ponto.retorno_almoco)}</p>
          </div>
        )}
        {ponto.saida && (
          <div>
            <span className="text-gray-400">Saída</span>
            <p className="font-medium text-gray-900">{fmtHora(ponto.saida)}</p>
          </div>
        )}
      </div>

      {ponto.observacao && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
          <p className="text-xs text-gray-500 mb-1">Justificativa do funcionário</p>
          <p className="text-sm text-gray-800">{ponto.observacao}</p>
        </div>
      )}

      {/* Observação do gestor */}
      <div>
        <button
          type="button"
          onClick={() => setShowObs(!showObs)}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          <MessageSquare size={12} />
          {showObs ? 'Ocultar observação' : 'Adicionar observação do gestor (opcional)'}
        </button>
        {showObs && (
          <textarea
            value={observacaoGestor}
            onChange={(e) => setObservacaoGestor(e.target.value)}
            placeholder="Descreva o motivo da aprovação ou rejeição…"
            rows={2}
            className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        )}
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={() => handleAnalise('aprovada')}
          disabled={isPending}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          <CheckCircle size={13} />
          Aprovar
        </button>
        <button
          onClick={() => handleAnalise('rejeitada')}
          disabled={isPending}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          <XCircle size={13} />
          Rejeitar
        </button>
      </div>
    </div>
  )
}
