'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useCallback } from 'react'
import { OSStatusBadge } from './OSStatusBadge'
import type { OrdemServicoListItem, StatusOS } from '../types'
import { STATUS_OS_LABEL } from '../types'

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'todos', label: 'Todos os status' },
  ...(['aberta','agendada','em_execucao','pronta_para_saida','concluida','cancelada'] as StatusOS[]).map(
    (s) => ({ value: s, label: STATUS_OS_LABEL[s] })
  ),
]

function fmtData(iso: string | null) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('pt-BR').format(new Date(iso + 'T00:00:00'))
}

function fmtDataHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}

interface OSListProps {
  ordens: OrdemServicoListItem[]
  total: number
  page: number
  pageSize: number
  search: string
  statusFilter: string
}

export function OSList({ ordens, total, page, pageSize, search, statusFilter }: OSListProps) {
  const router      = useRouter()
  const pathname    = usePathname()
  const searchParams = useSearchParams()
  const totalPages  = Math.ceil(total / pageSize)

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value && value !== 'todos') params.set(key, value)
      else params.delete(key)
      if (key !== 'page') params.delete('page')
      router.replace(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Buscar por número da OS…"
          defaultValue={search}
          onChange={(e) => updateParam('search', e.target.value)}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          defaultValue={statusFilter || 'todos'}
          onChange={(e) => updateParam('status', e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {ordens.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">Nenhuma ordem de serviço encontrada.</p>
          <p className="text-xs text-gray-600 mt-1">
            Converta um orçamento aprovado para criar uma OS.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600 w-24">Nº</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Cliente</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Instalação</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Criada em</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {ordens.map((os) => (
                <tr key={os.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-gray-700">
                    #{String(os.numero).padStart(6, '0')}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {(os.cliente as { nome: string } | null)?.nome ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <OSStatusBadge status={os.status as StatusOS} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {fmtData(os.data_instalacao)}
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">
                    {fmtDataHora(os.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/os/${os.id}`} className="text-blue-600 hover:underline">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{total} ordem{total !== 1 ? 's' : ''} de serviço</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => updateParam('page', String(page - 1))}
              className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Anterior
            </button>
            <span>{page} / {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => updateParam('page', String(page + 1))}
              className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
