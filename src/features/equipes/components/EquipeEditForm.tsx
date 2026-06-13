'use client'

import { useActionState } from 'react'
import { Loader2, CheckCircle } from 'lucide-react'
import { CARGO_LABEL } from '@/features/permissoes/config'
import type { EquipeDetalhe, UsuarioParaSelect, ActionResult } from '../types'

interface Props {
  equipe: EquipeDetalhe
  usuarios: UsuarioParaSelect[]
  action: (_prev: ActionResult, formData: FormData) => Promise<ActionResult>
}

export function EquipeEditForm({ equipe, usuarios, action }: Props) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(action, null)

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-5">
      <h2 className="text-sm font-semibold text-gray-900">Dados da equipe</h2>

      <form action={formAction} className="space-y-4">
        {/* Nome */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome da equipe <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nome"
            required
            defaultValue={equipe.nome}
            className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Responsável */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Responsável
          </label>
          <select
            name="responsavel_id"
            defaultValue={equipe.responsavel_id ?? ''}
            className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Nenhum responsável</option>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome} — {CARGO_LABEL[u.cargo] ?? u.cargo}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div className="flex items-center gap-3">
          <input type="hidden" name="ativo" value="false" />
          <input
            type="checkbox"
            id="ativo-edit"
            name="ativo"
            value="true"
            defaultChecked={equipe.ativo}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="ativo-edit" className="text-sm text-gray-700">
            Equipe ativa
          </label>
        </div>

        {state && 'error' in state && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {state.error}
          </p>
        )}

        {state && 'success' in state && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle size={16} />
            Alterações salvas com sucesso.
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            {isPending ? 'Salvando…' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </div>
  )
}
