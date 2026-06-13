'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useCallback } from 'react'
import { FilePlus } from 'lucide-react'
import { OrcamentoStatusBadge } from './OrcamentoStatusBadge'
import type { OrcamentoListItem, OrcamentoStatus } from '../types'
import { STATUS_LABEL } from '../types'

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'todos', label: 'Todos os status' },
  ...(['rascunho','enviado','aprovado','rejeitado','cancelado'] as OrcamentoStatus[]).map(
    (s) => ({ value: s, label: STATUS_LABEL[s] })
  ),
]

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

interface OrcamentoListProps {
  orcamentos: OrcamentoListItem[]
  total: number
  page: number
  pageSize: number
  search: string
  statusFilter: string
}

export function OrcamentoList({
  orcamentos,
  total,
  page,
  pageSize,
  search,
  statusFilter,
}: OrcamentoListProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const totalPages = Math.ceil(total / pageSize)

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
          placeholder="Buscar por número ou cliente…"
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
        <Link
          href="/orcamentos/novo"
          className="ml-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <FilePlus size={16} />
          Novo orçamento
        </Link>
      </div>

      {/* Table */}
      {orcamentos.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">Nenhum orçamento encontrado.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600 w-20">Nº</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Cliente</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Desconto</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Total</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orcamentos.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-gray-700">#{o.numero}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {(o.cliente as { nome: string } | null)?.nome ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {o.desconto > 0 ? formatBRL(o.desconto) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">
                    {formatBRL(o.total)}
                  </td>
                  <td className="px-4 py-3">
                    <OrcamentoStatusBadge status={o.status as OrcamentoStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/orcamentos/${o.id}`} className="text-blue-600 hover:underline">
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
          <span>{total} orçamento{total !== 1 ? 's' : ''}</span>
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
