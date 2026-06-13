'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { ActionResult, ProdutoOrcamentoRow } from '../types'

interface ProdutoOrcamentoFormProps {
  produto?: ProdutoOrcamentoRow
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>
}

export function ProdutoOrcamentoForm({ produto, action }: ProdutoOrcamentoFormProps) {
  const router = useRouter()
  const isEdit = !!produto

  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(action, null)

  return (
    <form action={formAction} className="space-y-5">
      {state && 'error' in state && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state && 'success' in state && state.success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Produto atualizado com sucesso.
        </div>
      )}

      {/* Nome */}
      <div>
        <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">
          Nome <span className="text-red-500">*</span>
        </label>
        <input
          id="nome"
          name="nome"
          type="text"
          required
          defaultValue={produto?.nome}
          placeholder="Ex: Box de banheiro, Janela, Porta, Vidro temperado…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Descrição */}
      <div>
        <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
          Descrição
        </label>
        <textarea
          id="descricao"
          name="descricao"
          rows={2}
          defaultValue={produto?.descricao ?? ''}
          placeholder="Detalhes opcionais sobre o produto…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Valores */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="valor_m2" className="block text-sm font-medium text-gray-700 mb-1">
            Valor por m² (R$)
          </label>
          <input
            id="valor_m2"
            name="valor_m2"
            type="number"
            min="0"
            step="0.01"
            defaultValue={Number(produto?.valor_m2 ?? 0)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="valor_minimo" className="block text-sm font-medium text-gray-700 mb-1">
            Valor mínimo (R$)
          </label>
          <input
            id="valor_minimo"
            name="valor_minimo"
            type="number"
            min="0"
            step="0.01"
            defaultValue={Number(produto?.valor_minimo ?? 0)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-gray-600">Aplicado quando a área calculada resulta em valor inferior</p>
        </div>
      </div>

      {/* Ativo (só na edição) */}
      {isEdit && (
        <div className="flex items-center gap-3">
          <input type="hidden" name="ativo" value="false" />
          <input
            id="ativo"
            name="ativo"
            type="checkbox"
            defaultChecked={produto.ativo}
            value="true"
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="ativo" className="text-sm text-gray-700">Produto ativo</label>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Criar produto'}
        </button>
        {isEdit ? (
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        ) : (
          <Link
            href="/orcamentos/produtos"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </Link>
        )}
      </div>
    </form>
  )
}
