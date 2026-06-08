'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { toggleEquipeAtivo } from '../actions'
import type { EquipeRow } from '../types'

type EquipeComContagem = EquipeRow & { membros: { count: number }[] }

interface Props {
  equipes: EquipeComContagem[]
}

export function EquipeList({ equipes }: Props) {
  const [isPending, startTransition] = useTransition()

  if (equipes.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
        <p className="text-sm text-gray-500">Nenhuma equipe cadastrada.</p>
        <p className="text-xs text-gray-400 mt-1">
          Crie equipes para organizar suas instalações.
        </p>
      </div>
    )
  }

  function handleToggle(id: string, ativo: boolean) {
    startTransition(async () => {
      const result = await toggleEquipeAtivo(id, !ativo)
      if (result && 'error' in result) {
        alert(result.error)
      }
    })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Nome</th>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Membros</th>
            <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {equipes.map((eq) => {
            const nMembros = eq.membros?.[0]?.count ?? 0
            return (
              <tr key={eq.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{eq.nome}</td>
                <td className="px-4 py-3 text-gray-600">{nMembros}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      eq.ativo
                        ? 'bg-green-50 text-green-700'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {eq.ativo ? 'Ativa' : 'Inativa'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-3">
                  <Link
                    href={`/agenda/equipes/${eq.id}`}
                    className="text-blue-600 hover:underline text-xs"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleToggle(eq.id, eq.ativo)}
                    disabled={isPending}
                    className="text-xs text-gray-500 hover:text-gray-700 disabled:opacity-40 transition-colors"
                  >
                    {eq.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
