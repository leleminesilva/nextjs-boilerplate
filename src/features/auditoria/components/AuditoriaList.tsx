'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { FileSearch } from 'lucide-react'

const ACAO_LABEL: Record<string, { label: string; color: string }> = {
  criacao:      { label: 'Criação',      color: 'bg-green-100 text-green-700' },
  edicao:       { label: 'Edição',       color: 'bg-blue-100 text-blue-700' },
  exclusao:     { label: 'Exclusão',     color: 'bg-red-100 text-red-700' },
  ativacao:     { label: 'Ativação',     color: 'bg-emerald-100 text-emerald-700' },
  desativacao:  { label: 'Desativação',  color: 'bg-gray-100 text-gray-600' },
}

const ENTIDADE_LABEL: Record<string, string> = {
  cliente:     'Cliente',
  orcamento:   'Orçamento',
  os:          'OS',
  usuario:     'Usuário',
  estoque:     'Estoque',
  financeiro:  'Financeiro',
  pedido:      'Pedido Fábrica',
}

type AuditoriaRow = {
  id: string
  entidade: string
  entidade_id: string | null
  acao: string
  descricao: string | null
  created_at: string
  usuarios: { nome: string; email: string } | null
}

interface AuditoriaListProps {
  registros: AuditoriaRow[]
  total: number
  page: number
  pageSize: number
  entidades: string[]
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

export function AuditoriaList({ registros, total, page, pageSize, entidades }: AuditoriaListProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const totalPages = Math.ceil(total / pageSize)

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      if (key !== 'page') params.delete('page')
      router.replace(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Buscar na descrição…"
          defaultValue={searchParams.get('search') ?? ''}
          onChange={(e) => updateParam('search', e.target.value)}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={searchParams.get('entidade') ?? ''}
          onChange={(e) => updateParam('entidade', e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos os módulos</option>
          {entidades.map((e) => (
            <option key={e} value={e}>{ENTIDADE_LABEL[e] ?? e}</option>
          ))}
        </select>

        <select
          value={searchParams.get('acao') ?? ''}
          onChange={(e) => updateParam('acao', e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todas as ações</option>
          {Object.entries(ACAO_LABEL).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>

        {total > 0 && (
          <span className="ml-auto text-sm text-gray-500">{total} registro{total !== 1 ? 's' : ''}</span>
        )}
      </div>

      {/* Tabela */}
      {registros.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-16 text-center gap-3">
          <FileSearch size={32} className="text-gray-300" />
          <p className="text-sm text-gray-500">Nenhum registro de auditoria encontrado.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Data</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Usuário</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Módulo</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Ação</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Descrição</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {registros.map((r) => {
                const acao = ACAO_LABEL[r.acao] ?? { label: r.acao, color: 'bg-gray-100 text-gray-600' }
                return (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{formatDate(r.created_at)}</td>
                    <td className="px-4 py-3">
                      {r.usuarios ? (
                        <div>
                          <p className="font-medium text-gray-900 text-xs">{r.usuarios.nome}</p>
                          <p className="text-gray-400 text-xs">{r.usuarios.email}</p>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">Sistema</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700 capitalize">
                      {ENTIDADE_LABEL[r.entidade] ?? r.entidade}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${acao.color}`}>
                        {acao.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 max-w-xs truncate">{r.descricao ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            disabled={page <= 1}
            onClick={() => updateParam('page', String(page - 1))}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-500">Página {page} de {totalPages}</span>
          <button
            disabled={page >= totalPages}
            onClick={() => updateParam('page', String(page + 1))}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Próxima
          </button>
        </div>
      )}
    </div>
  )
}
