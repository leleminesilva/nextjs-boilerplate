'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useCallback, useTransition } from 'react'
import { Plus, CheckCircle } from 'lucide-react'
import { marcarComoPago } from '../actions'
import type { LancamentoComCliente, LancamentoTipo, LancamentoStatus } from '../types'
import { STATUS_LABEL, STATUS_COLOR } from '../types'

const STATUS_OPTIONS = [
  { value: 'todos',     label: 'Todos' },
  { value: 'aberto',    label: 'Em aberto' },
  { value: 'pago',      label: 'Pago' },
  { value: 'cancelado', label: 'Cancelado' },
]

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function formatDate(iso?: string | null) {
  if (!iso) return '—'
  const d = new Date(`${iso}T12:00:00`)
  if (isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('pt-BR').format(d)
}

function LancamentoRow({ l, tipo }: { l: LancamentoComCliente; tipo: LancamentoType }) {
  const [pending, start] = useTransition()
  const status = l.status as LancamentoStatus

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      {tipo === 'receita' && (
        <td className="px-4 py-3 text-gray-600">{l.cliente?.nome ?? '—'}</td>
      )}
      <td className="px-4 py-3 text-gray-900">{l.descricao}</td>
      <td className="px-4 py-3 font-semibold text-right">
        <span className={tipo === 'receita' ? 'text-green-700' : 'text-red-600'}>
          {tipo === 'receita' ? '+' : '-'} {formatBRL(Number(l.valor))}
        </span>
      </td>
      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDate(l.vencimento)}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLOR[status]}`}>
          {STATUS_LABEL[status]}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          {status === 'aberto' && (
            <button
              onClick={() => start(() => { marcarComoPago(l.id) })}
              disabled={pending}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-40 transition-colors"
            >
              <CheckCircle size={13} />
              {pending ? '…' : 'Receber'}
            </button>
          )}
          <Link href={`/financeiro/${l.id}`} className="text-blue-600 hover:underline text-sm">
            Editar
          </Link>
        </div>
      </td>
    </tr>
  )
}

type LancamentoType = LancamentoTipo

interface LancamentoListProps {
  lancamentos: LancamentoComCliente[]
  total: number
  page: number
  pageSize: number
  search: string
  statusFilter: string
  tipo: LancamentoType
}

export function LancamentoList({
  lancamentos, total, page, pageSize, search, statusFilter, tipo,
}: LancamentoListProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()
  const totalPages   = Math.ceil(total / pageSize)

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

  const novoHref = `/financeiro/novo?tipo=${tipo}`
  const novoLabel = tipo === 'receita' ? 'Nova receita' : 'Nova despesa'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Buscar por descrição…"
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
          href={novoHref}
          className="ml-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus size={15} />
          {novoLabel}
        </Link>
      </div>

      {lancamentos.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">
            {tipo === 'receita' ? 'Nenhuma conta a receber.' : 'Nenhuma conta a pagar.'}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {tipo === 'receita' && (
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Cliente</th>
                )}
                <th className="px-4 py-3 text-left font-medium text-gray-600">Descrição</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Valor</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Vencimento</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lancamentos.map((l) => (
                <LancamentoRow key={l.id} l={l} tipo={tipo} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{total} lançamento{total !== 1 ? 's' : ''}</span>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))}
              className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 hover:bg-gray-50 transition-colors">
              Anterior
            </button>
            <span>{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => updateParam('page', String(page + 1))}
              className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 hover:bg-gray-50 transition-colors">
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
