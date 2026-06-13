'use client'

import { useActionState, useEffect, useRef } from 'react'
import { X, Loader2 } from 'lucide-react'
import { criarEquipe } from '../actions/equipes.actions'
import { CARGO_LABEL } from '@/features/permissoes/config'
import type { UsuarioParaSelect, ActionResult } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  usuarios: UsuarioParaSelect[]
}

export function EquipeModal({ open, onClose, usuarios }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(criarEquipe, null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open) d.showModal()
    else d.close()
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-xl border border-gray-200 bg-white shadow-xl p-0 w-full max-w-lg backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <h2 className="text-base font-semibold text-gray-900">Nova Equipe</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      <form action={formAction} className="px-6 py-5 space-y-5">
        {/* Nome */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome da equipe <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nome"
            required
            placeholder="Ex: Equipe João"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Responsável */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Responsável
          </label>
          <select
            name="responsavel_id"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Selecione um responsável…</option>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome} — {CARGO_LABEL[u.cargo] ?? u.cargo}
              </option>
            ))}
          </select>
        </div>

        {/* Membros */}
        {usuarios.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Membros iniciais
            </label>
            <div className="rounded-lg border border-gray-200 divide-y divide-gray-100 max-h-48 overflow-y-auto">
              {usuarios.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    name="usuario_ids"
                    value={u.id}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-900">{u.nome}</span>
                  <span className="text-xs text-gray-500 ml-auto">
                    {CARGO_LABEL[u.cargo] ?? u.cargo}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Status */}
        <div className="flex items-center gap-3">
          <input type="hidden" name="ativo" value="false" />
          <input
            type="checkbox"
            id="ativo-create"
            name="ativo"
            value="true"
            defaultChecked
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="ativo-create" className="text-sm text-gray-700">
            Equipe ativa
          </label>
        </div>

        {state && 'error' in state && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            {isPending ? 'Criando…' : 'Criar equipe'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
