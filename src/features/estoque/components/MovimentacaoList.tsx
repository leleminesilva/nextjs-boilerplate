'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useCallback } from 'react'
import { Plus } from 'lucide-react'
import type { MovimentacaoComProduto, MovimentacaoTipo } from '../types'
import { TIPO_MOV_LABEL, TIPO_MOV_COLOR } from '../types'

const TIPO_OPTIONS = [
  { value: 'todos',   label: 'Todos os tipos' },
  { value: 'entrada', label: 'Entrada' },
  { value: 'saida',   label: 'Saída' },
  { value: 'ajuste',  label: 'Ajuste' },
]

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

interface MovimentacaoListProps {
  movimentacoes: MovimentacaoComProduto[]
  total: number
  page: number
  pageSize: number
  tipoFilter: string
}

export function MovimentacaoList({ movimentacoes, total, page, pageSize, tipoFilter }: MovimentacaoListProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()
  const totalPages   = Math.ceil(total / pageSize)

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value && value !== 'todos') params.set(key, value); else params.delete(key)
      if (key !== 'page') params.delete('page')
      params.set('tab', 'movimentacoes')
      router.replace(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <select defaultValue={tipoFilter || 'todos'}
          onChange={(e) => updateParam('tipo', e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          {TIPO_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Link href="/estoque/movimentacoes/nova"
          className="ml-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap">
          <Plus size={15} />
          Nova movimentação
        </Link>
      </div>

      {movimentacoes.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">Nenhuma movimentação encontrada.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Data</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Produto</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Tipo</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Quantidade</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden sm:table-cell">Observação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movimentacoes.map((m) => {
                const tipo = m.tipo as MovimentacaoTipo
                const produto = m.produto as { nome: string; unidade: string } | null
                return (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-600 font-mono text-xs whitespace-nowrap">
                      {formatDateTime(m.created_at)}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {produto?.nome ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TIPO_MOV_COLOR[tipo]}`}>
                        {TIPO_MOV_LABEL[tipo]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                      {tipo === 'saida' ? '-' : '+'}{Number(m.quantidade).toLocaleString('pt-BR')}
                      <span className="ml-1 text-xs text-gray-600">{produto?.unidade}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{m.observacao ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{total} movimentaç{total !== 1 ? 'ões' : 'ão'}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))}
              className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 hover:bg-gray-50 transition-colors">Anterior</button>
            <span>{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => updateParam('page', String(page + 1))}
              className="rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 hover:bg-gray-50 transition-colors">Próxima</button>
          </div>
        </div>
      )}
    </div>
  )
}
