'use client'

import Link from 'next/link'
import { OSStatusBadge } from '@/features/os/components/OSStatusBadge'
import type { AgendaInstalacao } from '../types'

interface Props {
  instalacao: AgendaInstalacao
  compact?: boolean
}

export function EventoOS({ instalacao, compact }: Props) {
  const { osId, numeroOS, clienteNome, horaInicio, horaFim, status, atrasada } = instalacao

  const horario = horaInicio
    ? `${horaInicio.slice(0, 5)}${horaFim ? `–${horaFim.slice(0, 5)}` : ''}`
    : 'Horário não definido'

  if (compact) {
    return (
      <Link
        href={`/os/${osId}`}
        className="block truncate text-xs px-1 py-0.5 rounded hover:bg-gray-100 transition-colors"
      >
        <span className="font-mono text-gray-600">#{String(numeroOS).padStart(6, '0')}</span>{' '}
        <span className="font-medium text-gray-800 truncate">{clienteNome}</span>
        {atrasada && (
          <span className="ml-1 inline-flex items-center rounded-full bg-red-100 px-1 py-0.5 text-xs font-semibold text-red-700">
            ATR
          </span>
        )}
      </Link>
    )
  }

  return (
    <Link
      href={`/os/${osId}`}
      className="block rounded-lg border border-gray-200 bg-white p-3 hover:bg-gray-50 hover:border-gray-300 transition-colors group"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-gray-600">
              #{String(numeroOS).padStart(6, '0')}
            </span>
            {atrasada && (
              <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                ATRASADA
              </span>
            )}
          </div>
          <p className="font-medium text-gray-900 text-sm mt-0.5 truncate">{clienteNome}</p>
          <p className="text-xs text-gray-600 mt-0.5">{horario}</p>
          {instalacao.enderecoResumido && (
            <p className="text-xs text-gray-600 mt-0.5 truncate">{instalacao.enderecoResumido}</p>
          )}
        </div>
        <OSStatusBadge status={status} size="sm" />
      </div>
    </Link>
  )
}
