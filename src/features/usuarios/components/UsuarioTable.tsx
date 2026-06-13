'use client'

import { useState, useTransition } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { UserPlus, ChevronDown } from 'lucide-react'
import { CargoBadge } from './CargoBadge'
import { UsuarioModal } from './UsuarioModal'
import { alterarCargo, alterarStatusUsuario } from '../actions'
import { CARGOS_DISPONIVEIS, CARGO_LABEL } from '@/features/permissoes/config'
import type { CargoEnum } from '@/types/supabase'
import type { UsuarioRow } from '../types'

interface UsuarioTableProps {
  usuarios: UsuarioRow[]
  isAdmin: boolean
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

export function UsuarioTable({ usuarios, isAdmin }: UsuarioTableProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [modalOpen, setModalOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [actionError, setActionError] = useState<string | null>(null)

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.replace(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  const handleAlterarCargo = (usuarioId: string, cargo: CargoEnum) => {
    setActionError(null)
    startTransition(async () => {
      const result = await alterarCargo(usuarioId, cargo)
      if (result && 'error' in result) setActionError(result.error)
    })
  }

  const handleToggleAtivo = (usuarioId: string, ativo: boolean) => {
    setActionError(null)
    startTransition(async () => {
      const result = await alterarStatusUsuario(usuarioId, ativo)
      if (result && 'error' in result) setActionError(result.error)
    })
  }

  const cargoFilter = searchParams.get('cargo') ?? ''
  const statusFilter = searchParams.get('status') ?? ''

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Buscar por nome ou email…"
          defaultValue={searchParams.get('search') ?? ''}
          onChange={(e) => updateParam('search', e.target.value)}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={cargoFilter}
          onChange={(e) => updateParam('cargo', e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos os cargos</option>
          {CARGOS_DISPONIVEIS.map((c) => (
            <option key={c} value={c}>{CARGO_LABEL[c]}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => updateParam('status', e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
        </select>

        {isAdmin && (
          <button
            onClick={() => setModalOpen(true)}
            className="ml-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <UserPlus size={16} />
            Novo Usuário
          </button>
        )}
      </div>

      {actionError && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{actionError}</div>
      )}

      {/* Table */}
      {usuarios.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-500">Nenhum usuário encontrado.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Nome</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Email</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Cargo</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Cadastro</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Último acesso</th>
                {isAdmin && (
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Ações</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usuarios.map((u) => (
                <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${!u.ativo ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-900">{u.nome}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3">
                    {isAdmin ? (
                      <div className="relative inline-block">
                        <select
                          defaultValue={u.cargo}
                          disabled={isPending}
                          onChange={(e) => handleAlterarCargo(u.id, e.target.value as CargoEnum)}
                          className="appearance-none rounded-full py-0.5 pl-2.5 pr-6 text-xs font-medium bg-transparent border border-gray-200 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                          {CARGOS_DISPONIVEIS.map((c) => (
                            <option key={c} value={c}>{CARGO_LABEL[c]}</option>
                          ))}
                        </select>
                        <ChevronDown size={10} className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500" />
                      </div>
                    ) : (
                      <CargoBadge cargo={u.cargo} />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      u.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {u.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(u.created_at)}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(u.ultimo_acesso)}</td>
                  {isAdmin && (
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleAtivo(u.id, !u.ativo)}
                        disabled={isPending}
                        className={`rounded-md px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                          u.ativo
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                      >
                        {u.ativo ? 'Desativar' : 'Ativar'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <UsuarioModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
