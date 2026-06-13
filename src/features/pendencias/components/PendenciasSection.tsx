'use client'

import { useTransition } from 'react'
import { Bell, CheckCircle2 } from 'lucide-react'
import { resolverPendencia } from '../actions'
import {
  TIPO_PENDENCIA_LABEL,
  TIPO_PENDENCIA_COLOR,
  type Pendencia,
  type TipoPendencia,
} from '../types'

function formatData(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

function PendenciaItem({ pendencia }: { pendencia: Pendencia }) {
  const [isPending, startTransition] = useTransition()

  function handleResolver() {
    startTransition(async () => {
      await resolverPendencia(pendencia.id)
    })
  }

  const tipo = pendencia.tipo as TipoPendencia

  return (
    <div className="flex items-start gap-4 p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
      <div className={`mt-0.5 flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${TIPO_PENDENCIA_COLOR[tipo]}`}>
        {TIPO_PENDENCIA_LABEL[tipo]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{pendencia.titulo}</p>
        {pendencia.descricao && (
          <p className="text-xs text-gray-600 mt-0.5">{pendencia.descricao}</p>
        )}
        <p className="text-xs text-gray-600 mt-1">{formatData(pendencia.created_at)}</p>
      </div>
      <button
        onClick={handleResolver}
        disabled={isPending}
        className="flex-shrink-0 flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
      >
        <CheckCircle2 size={13} />
        {isPending ? 'Resolvendo…' : 'Resolver'}
      </button>
    </div>
  )
}

export function PendenciasSection({ pendencias }: { pendencias: Pendencia[] }) {
  if (pendencias.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center">
        <CheckCircle2 size={32} className="mx-auto mb-2 text-green-400" />
        <p className="text-sm text-gray-600">Nenhuma pendência em aberto.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-white overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-amber-100 bg-amber-50">
        <div className="p-1.5 rounded-lg bg-amber-100">
          <Bell size={16} className="text-amber-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-amber-900">
            {pendencias.length} {pendencias.length === 1 ? 'pendência em aberto' : 'pendências em aberto'}
          </p>
          <p className="text-xs text-amber-700">Ações que precisam de atenção</p>
        </div>
      </div>
      <div>
        {pendencias.map((p) => (
          <PendenciaItem key={p.id} pendencia={p} />
        ))}
      </div>
    </div>
  )
}
