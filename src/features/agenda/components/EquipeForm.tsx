'use client'

import { useActionState } from 'react'
import type { ActionResult } from '../types'

interface Props {
  action: (_prev: ActionResult, formData: FormData) => Promise<ActionResult>
  defaultValues?: {
    nome?: string
    ativo?: boolean
  }
  showAtivo?: boolean
  submitLabel?: string
}

export function EquipeForm({ action, defaultValues, showAtivo = false, submitLabel = 'Salvar' }: Props) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(action, null)

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nome da equipe <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="nome"
          defaultValue={defaultValues?.nome ?? ''}
          placeholder="Ex: Equipe João"
          required
          className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {showAtivo && (
        <div className="flex items-center gap-3">
          <input type="hidden" name="ativo" value="false" />
          <input
            type="checkbox"
            id="ativo"
            name="ativo"
            value="true"
            defaultChecked={defaultValues?.ativo ?? true}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="ativo" className="text-sm text-gray-700">
            Equipe ativa
          </label>
        </div>
      )}

      {state && 'error' in state && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isPending ? 'Salvando…' : submitLabel}
      </button>
    </form>
  )
}
