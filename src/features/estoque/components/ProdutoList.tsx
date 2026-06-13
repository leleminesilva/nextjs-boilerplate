'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useCallback } from 'react'
import { Plus, AlertTriangle } from 'lucide-react'
import type { ProdutoRow } from '../types'

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

interface ProdutoListProps {
  produtos: ProdutoRow[]
  total: number
  page: number
  pageSize: number
  search: string
}

export function ProdutoList({ produtos, total, page, pageSize, search }: ProdutoListProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()
  const totalPages   = Math.ceil(total / pageSize)

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value); else params.delete(key)
      if (key !== 'page') params.delete('page')
      params.set('tab', 'produtos')
      router.replace(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input type="search" placeholder="Buscar produto…" defaultValue={search}
          onChange={(e) => updateParam('search', e.target.value)}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <Link href="/estoque/produtos/novo"
          className="ml-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap">
          <Plus size={15} />
          Novo produto
        </Link>
      </div>

      {produtos.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">Nenhum produto encontrado.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Produto</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Estoque</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600 hidden sm:table-cell">Mínimo</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600 hidden md:table-cell">Custo</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600 hidden md:table-cell">Venda</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {produtos.map((p) => {
                const baixo = Number(p.estoque_atual) <= Number(p.estoque_minimo)
                return (
                  <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${!p.ativo ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{p.nome}</span>
                        <span className="text-xs text-gray-600">{p.unidade}</span>
                        {baixo && p.ativo && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                            <AlertTriangle size={10} />
                            Baixo
                          </span>
                        )}
                      </div>
                      {p.descricao && <div className="text-xs text-gray-600 mt-0.5">{p.descricao}</div>}
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold ${baixo && p.ativo ? 'text-amber-700' : 'text-gray-900'}`}>
                      {Number(p.estoque_atual).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600 hidden sm:table-cell">
                      {Number(p.estoque_minimo).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600 hidden md:table-cell">
                      {formatBRL(Number(p.valor_custo))}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600 hidden md:table-cell">
                      {formatBRL(Number(p.valor_venda))}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/estoque/produtos/${p.id}`} className="text-blue-600 hover:underline text-sm">
                        Editar
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{total} produto{total !== 1 ? 's' : ''}</span>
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
