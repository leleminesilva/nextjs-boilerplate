'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useCallback, useTransition } from 'react'
import { CalendarPlus, CheckCircle } from 'lucide-react'
import { concluirCompromisso } from '../actions'
import type { CompromissoComCliente, CompromissoStatus } from '../types'
import { STATUS_LABEL, STATUS_COLOR } from '../types'
import type { AgendaView } from '../services/agenda.service'

const TABS: { value: AgendaView; label: string }[] = [
  { value: 'hoje',    label: 'Hoje' },
  { value: 'amanha',  label: 'Amanhã' },
  { value: 'futuros', label: 'Futuros' },
]

const STATUS_FILTER_OPTIONS = [
  { value: 'todos',     label: 'Todos os status' },
  { value: 'agendado',  label: 'Agendado' },
  { value: 'concluido', label: 'Concluído' },
  { value: 'cancelado', label: 'Cancelado' },
]

function formatDataHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

function CompromissoRow({ c }: { c: CompromissoComCliente }) {
  const [pending, start] = useTransition()
  const status = c.status as CompromissoStatus

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3 font-mono text-xs text-gray-600 whitespace-nowrap">
        {formatDataHora(c.data_hora)}
      </td>
      <td className="px-4 py-3 font-medium text-gray-900">{c.titulo}</td>
      <td className="px-4 py-3 text-gray-600">{c.cliente.nome}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLOR[status]}`}>
          {STATUS_LABEL[status]}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          {status === 'agendado' && (
            <button
              onClick={() => start(() => { concluirCompromisso(c.id) })}
              disabled={pending}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-40 transition-colors"
            >
              <CheckCircle size={13} />
              {pending ? '…' : 'Concluir'}
            </button>
          )}
          <Link href={`/agenda/${c.id}`} className="text-blue-600 hover:underline text-sm">
            Editar
          </Link>
        </div>
      </td>
    </tr>
  )
}

interface CompromissoListProps {
  compromissos: CompromissoComCliente[]
  total: number
  page: number
  pageSize: number
  search: string
  statusFilter: string
  view: AgendaView
}

export function CompromissoList({
  compromissos, total, page, pageSize, search, statusFilter, view,
}: CompromissoListProps) {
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

  const EMPTY_MSG: Record<AgendaView, string> = {
    hoje:    'Nenhum compromisso para hoje.',
    amanha:  'Nenhum compromisso para amanhã.',
    futuros: 'Nenhum compromisso futuro.',
  }

  return (
    <div className="space-y-4">
      {/* Tabs + toolbar */}
      <div className="space-y-3">
        <div className="flex items-center gap-1 border-b border-gray-200">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => updateParam('view', tab.value)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                view === tab.value
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <Link
            href="/agenda/novo"
            className="ml-auto mb-1 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <CalendarPlus size={15} />
            Novo compromisso
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="search"
            placeholder="Buscar por cliente ou título…"
            defaultValue={search}
            onChange={(e) => updateParam('search', e.target.value)}
            className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            defaultValue={statusFilter || 'todos'}
            onChange={(e) => updateParam('status', e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUS_FILTER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      {compromissos.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">{EMPTY_MSG[view]}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Data / Hora</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Título</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Cliente</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {compromissos.map((c) => (
                <CompromissoRow key={c.id} c={c} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{total} compromisso{total !== 1 ? 's' : ''}</span>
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
