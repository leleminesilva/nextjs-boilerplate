'use client'

import { useActionState, useTransition, useState } from 'react'
import { Trash2, Plus } from 'lucide-react'
import { adicionarMaterial, removerMaterial } from '../actions'
import type { OrdemServicoMaterialComProduto, StatusOS, ActionResult } from '../types'

interface ProdutoSelect {
  id: string
  nome: string
  unidade: string
  estoque_atual: number
}

interface Props {
  osId: string
  status: StatusOS
  materiais: OrdemServicoMaterialComProduto[]
  produtos: ProdutoSelect[]
}

const initialState: ActionResult = {}

export function MaterialSection({ osId, status, materiais, produtos }: Props) {
  const encerrada = status === 'concluida' || status === 'cancelada'
  const [state, formAction, isPendingAdd] = useActionState(adicionarMaterial, initialState)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [isPendingRemove, startRemove] = useTransition()

  function handleRemover(materialId: string) {
    setRemovingId(materialId)
    startRemove(async () => {
      await removerMaterial(materialId, osId)
      setRemovingId(null)
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-900">Materiais utilizados</h3>

      {encerrada && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2">
          <p className="text-xs text-gray-500">OS encerrada — somente leitura</p>
        </div>
      )}

      {/* Lista de materiais */}
      {materiais.length === 0 ? (
        <p className="text-sm text-gray-400 italic">Nenhum material adicionado.</p>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Material</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600">Qtd</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600">Em estoque</th>
                {!encerrada && <th className="px-4 py-2 w-10" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {materiais.map((m) => {
                const estoqueInsuficiente =
                  !encerrada && m.produto.estoque_atual < m.quantidade
                return (
                  <tr key={m.id} className={estoqueInsuficiente ? 'bg-red-50' : ''}>
                    <td className="px-4 py-2 text-gray-900">
                      {m.produto.nome}
                      {estoqueInsuficiente && (
                        <span className="ml-2 text-xs text-red-600 font-medium">
                          estoque insuficiente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right text-gray-700">
                      {Number(m.quantidade).toLocaleString('pt-BR')} {m.produto.unidade}
                    </td>
                    <td className={`px-4 py-2 text-right text-sm ${estoqueInsuficiente ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                      {Number(m.produto.estoque_atual).toLocaleString('pt-BR')} {m.produto.unidade}
                    </td>
                    {!encerrada && (
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          disabled={isPendingRemove && removingId === m.id}
                          onClick={() => handleRemover(m.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                          title="Remover material"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Formulário de adição */}
      {!encerrada && (
        <form action={formAction} className="flex flex-wrap items-end gap-3 pt-2 border-t border-gray-100">
          <input type="hidden" name="ordem_servico_id" value={osId} />

          <div className="flex-1 min-w-48">
            <label className="block text-xs font-medium text-gray-600 mb-1">Produto</label>
            <select
              name="produto_id"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecionar produto…</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — estoque: {Number(p.estoque_atual).toLocaleString('pt-BR')} {p.unidade}
                </option>
              ))}
            </select>
          </div>

          <div className="w-28">
            <label className="block text-xs font-medium text-gray-600 mb-1">Quantidade</label>
            <input
              type="number"
              name="quantidade"
              min="0.01"
              step="0.01"
              required
              placeholder="0"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={isPendingAdd}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Plus size={15} />
            Adicionar
          </button>
        </form>
      )}

      {state.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}
    </div>
  )
}
