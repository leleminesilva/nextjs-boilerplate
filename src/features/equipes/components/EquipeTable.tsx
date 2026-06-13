'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Search, Pencil, Trash2, Users } from 'lucide-react'
import { alterarStatusEquipe, excluirEquipe } from '../actions/equipes.actions'
import { EquipeModal } from './EquipeModal'
import type { EquipeComDetalhes, UsuarioParaSelect } from '../types'
import type { CargoEnum } from '@/types/supabase'

interface Props {
  equipes: EquipeComDetalhes[]
  usuarios: UsuarioParaSelect[]
  cargo: CargoEnum
}

const canWrite = (cargo: CargoEnum) =>
  cargo === 'administrador' || cargo === 'gerente'

const canDelete = (cargo: CargoEnum) => cargo === 'administrador'
const canToggle = (cargo: CargoEnum) => cargo === 'administrador'

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(iso))
}

export function EquipeTable({ equipes, usuarios, cargo }: Props) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [filtroAtivo, setFiltroAtivo] = useState<'todos' | 'ativo' | 'inativo'>('todos')
  const [actionError, setActionError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const filtered = equipes.filter((eq) => {
    const matchSearch =
      !search || eq.nome.toLowerCase().includes(search.toLowerCase())
    const matchAtivo =
      filtroAtivo === 'todos' ||
      (filtroAtivo === 'ativo' && eq.ativo) ||
      (filtroAtivo === 'inativo' && !eq.ativo)
    return matchSearch && matchAtivo
  })

  const handleToggle = (id: string, ativo: boolean) => {
    setActionError(null)
    startTransition(async () => {
      const result = await alterarStatusEquipe(id, !ativo)
      if (result && 'error' in result) setActionError(result.error)
    })
  }

  const handleExcluir = (id: string, nome: string) => {
    if (!confirm(`Excluir a equipe "${nome}"? Esta ação não pode ser desfeita.`)) return
    setActionError(null)
    startTransition(async () => {
      const result = await excluirEquipe(id)
      if (result && 'error' in result) setActionError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Buscar equipe…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={filtroAtivo}
          onChange={(e) =>
            setFiltroAtivo(e.target.value as 'todos' | 'ativo' | 'inativo')
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="todos">Todas</option>
          <option value="ativo">Ativas</option>
          <option value="inativo">Inativas</option>
        </select>

        {canWrite(cargo) && (
          <button
            onClick={() => setModalOpen(true)}
            className="ml-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus size={16} />
            Nova Equipe
          </button>
        )}
      </div>

      {actionError && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <Users size={32} className="mx-auto mb-3 text-gray-300" />
          <p className="text-sm text-gray-500">
            {equipes.length === 0
              ? 'Nenhuma equipe cadastrada.'
              : 'Nenhuma equipe encontrada.'}
          </p>
          {equipes.length === 0 && canWrite(cargo) && (
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 text-sm text-blue-600 hover:underline"
            >
              Criar primeira equipe
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Nome
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Responsável
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Membros
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Criação
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((eq) => (
                  <tr
                    key={eq.id}
                    className={`hover:bg-gray-50 transition-colors ${!eq.ativo ? 'opacity-60' : ''}`}
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {eq.nome}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {eq.responsavel?.nome ?? <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <span className="inline-flex items-center gap-1">
                        <Users size={13} className="text-gray-400" />
                        {eq.membros_count}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          eq.ativo
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {eq.ativo ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {formatDate(eq.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {canWrite(cargo) && (
                          <Link
                            href={`/configuracoes/equipes/${eq.id}`}
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Pencil size={12} />
                            Editar
                          </Link>
                        )}
                        {canToggle(cargo) && (
                          <button
                            onClick={() => handleToggle(eq.id, eq.ativo)}
                            disabled={isPending}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                              eq.ativo
                                ? 'text-orange-600 hover:bg-orange-50'
                                : 'text-green-700 hover:bg-green-50'
                            }`}
                          >
                            {eq.ativo ? 'Desativar' : 'Ativar'}
                          </button>
                        )}
                        {canDelete(cargo) && (
                          <button
                            onClick={() => handleExcluir(eq.id, eq.nome)}
                            disabled={isPending}
                            className="rounded-md p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                            title="Excluir equipe"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EquipeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        usuarios={usuarios}
      />
    </div>
  )
}
