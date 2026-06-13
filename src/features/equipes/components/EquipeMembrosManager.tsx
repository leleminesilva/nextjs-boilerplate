'use client'

import { useState, useTransition } from 'react'
import { UserPlus, X } from 'lucide-react'
import { adicionarMembroEquipe, removerMembroEquipe } from '../actions/equipes.actions'
import { CARGO_LABEL } from '@/features/permissoes/config'
import type { MembroComUsuario, UsuarioParaSelect } from '../types'
import type { CargoEnum } from '@/types/supabase'

interface Props {
  equipeId: string
  membros: MembroComUsuario[]
  usuarios: UsuarioParaSelect[]
  cargo: CargoEnum
}

export function EquipeMembrosManager({ equipeId, membros, usuarios, cargo }: Props) {
  const canEdit = cargo === 'administrador' || cargo === 'gerente'
  const [actionError, setActionError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [isPending, startTransition] = useTransition()

  const membroIds = new Set(membros.map((m) => m.usuario_id))
  const disponiveis = usuarios.filter((u) => !membroIds.has(u.id))

  const handleAdicionar = () => {
    if (!selectedId) return
    setActionError(null)
    startTransition(async () => {
      const result = await adicionarMembroEquipe(equipeId, selectedId)
      if (result && 'error' in result) {
        setActionError(result.error)
      } else {
        setSelectedId('')
      }
    })
  }

  const handleRemover = (membroId: string) => {
    setActionError(null)
    startTransition(async () => {
      const result = await removerMembroEquipe(membroId, equipeId)
      if (result && 'error' in result) setActionError(result.error)
    })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Membros da equipe</h2>

      {membros.length === 0 ? (
        <p className="text-sm text-gray-500">Nenhum membro adicionado.</p>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">
                  Nome
                </th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">
                  Cargo
                </th>
                {canEdit && <th className="px-4 py-2" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {membros.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-gray-900">
                    {m.usuario?.nome}
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">
                    {CARGO_LABEL[m.usuario?.cargo] ?? m.usuario?.cargo}
                  </td>
                  {canEdit && (
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => handleRemover(m.id)}
                        disabled={isPending}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors"
                      >
                        <X size={12} />
                        Remover
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {canEdit && disponiveis.length > 0 && (
        <div className="flex items-end gap-3 pt-1">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Adicionar membro
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={isPending}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecione um usuário…</option>
              {disponiveis.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome} — {CARGO_LABEL[u.cargo] ?? u.cargo}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleAdicionar}
            disabled={isPending || !selectedId}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <UserPlus size={14} />
            {isPending ? 'Adicionando…' : 'Adicionar'}
          </button>
        </div>
      )}

      {canEdit && disponiveis.length === 0 && usuarios.length > 0 && (
        <p className="text-xs text-gray-500">
          Todos os usuários ativos já são membros desta equipe.
        </p>
      )}

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </p>
      )}
    </div>
  )
}
