'use client'

import { useActionState } from 'react'
import { agendarOS } from '../actions'
import type { ActionResult, EquipeParaSelect } from '../types'
import type { StatusOS } from '@/features/os/types'

interface Props {
  osId: string
  status: StatusOS
  dataInstalacao: string | null
  horaInicio: string | null
  horaFim: string | null
  equipeId: string | null
  equipes: EquipeParaSelect[]
}

function fmt5(time: string | null): string {
  if (!time) return ''
  return time.slice(0, 5)
}

export function AgendamentoSection({
  osId,
  status,
  dataInstalacao,
  horaInicio,
  horaFim,
  equipeId,
  equipes,
}: Props) {
  const readonly = status === 'concluida' || status === 'cancelada'

  const [state, action, isPending] = useActionState<ActionResult, FormData>(
    agendarOS,
    null
  )

  const hasSuccess = state !== null && 'success' in state
  const hasError   = state !== null && 'error' in state

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-sm font-semibold text-gray-900 mb-4">Agendamento</h2>

      {readonly ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Data de instalação</p>
            <p className="font-medium text-gray-900">
              {dataInstalacao
                ? new Intl.DateTimeFormat('pt-BR').format(new Date(dataInstalacao + 'T00:00:00'))
                : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Início</p>
            <p className="font-medium text-gray-900">{fmt5(horaInicio) || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Fim</p>
            <p className="font-medium text-gray-900">{fmt5(horaFim) || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Equipe</p>
            <p className="font-medium text-gray-900">
              {equipes.find((e) => e.id === equipeId)?.nome ?? (equipeId ? 'Equipe desconhecida' : '—')}
            </p>
          </div>
        </div>
      ) : (
        <form action={action}>
          <input type="hidden" name="os_id" value={osId} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Data de instalação <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="data_instalacao"
                defaultValue={dataInstalacao ?? ''}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Hora início <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <input
                type="time"
                name="hora_inicio"
                defaultValue={fmt5(horaInicio)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Hora fim <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <input
                type="time"
                name="hora_fim"
                defaultValue={fmt5(horaFim)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Equipe <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <select
                name="equipe_id"
                defaultValue={equipeId ?? ''}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sem equipe</option>
                {equipes.map((e) => (
                  <option key={e.id} value={e.id}>{e.nome}</option>
                ))}
              </select>
            </div>
          </div>

          {hasError && 'error' in state && (
            <p className="mt-3 text-sm text-red-600">{(state as { error: string }).error}</p>
          )}
          {hasSuccess && (
            <p className="mt-3 text-sm text-green-600">Agendamento salvo com sucesso.</p>
          )}

          <div className="mt-4">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Salvando…' : 'Salvar agendamento'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
