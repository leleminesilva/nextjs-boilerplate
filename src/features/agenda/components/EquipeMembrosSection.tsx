'use client'

import { useActionState, useTransition } from 'react'
import { adicionarMembro, removerMembro } from '../actions'
import type { ActionResult, EquipeComMembros } from '../types'

interface Props {
  equipeId: string
  membros: EquipeComMembros['membros']
  usuariosDisponiveis: { id: string; nome: string; cargo: string }[]
}

const CARGO_LABEL: Record<string, string> = {
  administrador: 'Administrador',
  gestor:        'Gestor',
  vendedor:      'Vendedor',
  montador:      'Montador',
  estoquista:    'Estoquista',
  financeiro:    'Financeiro',
}

export function EquipeMembrosSection({ equipeId, membros, usuariosDisponiveis }: Props) {
  const [isPending, startTransition] = useTransition()

  const membroIds = membros.map((m) => m.usuario_id)
  const disponiveis = usuariosDisponiveis.filter((u) => !membroIds.includes(u.id))

  const adicionarComId = adicionarMembro

  const [state, addAction, isAdding] = useActionState<ActionResult, FormData>(
    adicionarComId,
    null
  )

  function handleRemover(membroId: string) {
    startTransition(async () => {
      const result = await removerMembro(membroId, equipeId)
      if (result && 'error' in result) {
        alert(result.error)
      }
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Membros da equipe</h2>

      {membros.length === 0 ? (
        <p className="text-sm text-gray-500">Nenhum membro adicionado.</p>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Nome</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Cargo</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {membros.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2 font-medium text-gray-900">{m.usuario?.nome}</td>
                  <td className="px-4 py-2 text-gray-500">
                    {CARGO_LABEL[m.usuario?.cargo ?? ''] ?? m.usuario?.cargo}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button
                      onClick={() => handleRemover(m.id)}
                      disabled={isPending}
                      className="text-xs text-red-600 hover:underline disabled:opacity-40"
                    >
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {disponiveis.length > 0 && (
        <form action={addAction} className="flex items-end gap-3 pt-2">
          <input type="hidden" name="equipe_id" value={equipeId} />
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Adicionar membro
            </label>
            <select
              name="usuario_id"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecione…</option>
              {disponiveis.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome} — {CARGO_LABEL[u.cargo] ?? u.cargo}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={isAdding}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isAdding ? 'Adicionando…' : 'Adicionar'}
          </button>
        </form>
      )}

      {state && 'error' in state && (
        <p className="text-sm text-red-600">{(state as { error: string }).error}</p>
      )}
    </div>
  )
}
