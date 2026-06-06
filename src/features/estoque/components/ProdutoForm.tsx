'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { criarProduto, atualizarProduto } from '../actions'
import type { ActionResult, ProdutoRow } from '../types'
import { UNIDADES } from '../types'

interface ProdutoFormProps {
  produto?: ProdutoRow
}

export function ProdutoForm({ produto }: ProdutoFormProps) {
  const router = useRouter()
  const isEdit = !!produto

  const boundAction = isEdit
    ? atualizarProduto.bind(null, produto.id)
    : criarProduto

  const [state, action, isPending] = useActionState<ActionResult, FormData>(boundAction, null)

  return (
    <form action={action} className="space-y-5">
      {state && 'error' in state && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>
      )}
      {state && 'success' in state && state.success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">Produto atualizado.</div>
      )}

      {/* Nome + Unidade */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">
            Nome <span className="text-red-500">*</span>
          </label>
          <input id="nome" name="nome" type="text" required defaultValue={produto?.nome}
            placeholder="Ex: Perfil de alumínio 2m"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="unidade" className="block text-sm font-medium text-gray-700 mb-1">Unidade</label>
          <select id="unidade" name="unidade" defaultValue={produto?.unidade ?? 'un'}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {UNIDADES.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      {/* Descrição */}
      <div>
        <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
        <textarea id="descricao" name="descricao" rows={2} defaultValue={produto?.descricao ?? ''}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
      </div>

      {/* Estoque */}
      <div className="grid grid-cols-2 gap-4">
        {!isEdit && (
          <div>
            <label htmlFor="estoque_atual" className="block text-sm font-medium text-gray-700 mb-1">Estoque inicial</label>
            <input id="estoque_atual" name="estoque_atual" type="number" min="0" step="0.01" defaultValue="0"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        )}
        <div>
          <label htmlFor="estoque_minimo" className="block text-sm font-medium text-gray-700 mb-1">Estoque mínimo</label>
          <input id="estoque_minimo" name="estoque_minimo" type="number" min="0" step="0.01"
            defaultValue={Number(produto?.estoque_minimo ?? 0)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>

      {/* Valores */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="valor_custo" className="block text-sm font-medium text-gray-700 mb-1">Valor de custo (R$)</label>
          <input id="valor_custo" name="valor_custo" type="number" min="0" step="0.01"
            defaultValue={Number(produto?.valor_custo ?? 0)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="valor_venda" className="block text-sm font-medium text-gray-700 mb-1">Valor de venda (R$)</label>
          <input id="valor_venda" name="valor_venda" type="number" min="0" step="0.01"
            defaultValue={Number(produto?.valor_venda ?? 0)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>

      {/* Ativo (só na edição) */}
      {isEdit && (
        <div className="flex items-center gap-3">
          <input type="hidden" name="ativo" value="false" />
          <input id="ativo" name="ativo" type="checkbox" defaultChecked={produto.ativo}
            value="true"
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
          <label htmlFor="ativo" className="text-sm text-gray-700">Produto ativo</label>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {isPending ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Criar produto'}
        </button>
        {isEdit ? (
          <button type="button" onClick={() => router.back()}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
        ) : (
          <Link href="/estoque?tab=produtos"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </Link>
        )}
      </div>
    </form>
  )
}
