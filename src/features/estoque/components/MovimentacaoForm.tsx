'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { registrarMovimentacao } from '../actions'
import type { ActionResult, MovimentacaoTipo } from '../types'
import { TIPO_MOV_LABEL } from '../types'

type ProdutoOption = { id: string; nome: string; unidade: string; estoque_atual: number }

interface MovimentacaoFormProps {
  produtos: ProdutoOption[]
  defaultProdutoId?: string
}

const TIPO_DESC: Record<MovimentacaoTipo, string> = {
  entrada: 'Adiciona ao estoque. Ex: compra de material.',
  saida:   'Remove do estoque. Ex: uso em uma obra.',
  ajuste:  'Corrige o estoque para o valor informado.',
}

export function MovimentacaoForm({ produtos, defaultProdutoId }: MovimentacaoFormProps) {
  const [state, action, isPending] = useActionState<ActionResult, FormData>(registrarMovimentacao, null)
  const [tipo, setTipo] = useState<MovimentacaoTipo>('entrada')
  const [produtoId, setProdutoId] = useState(defaultProdutoId ?? '')

  const produtoSelecionado = produtos.find(p => p.id === produtoId)

  return (
    <form action={action} className="space-y-5">
      {state && 'error' in state && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>
      )}

      {/* Produto */}
      <div>
        <label htmlFor="produto_id" className="block text-sm font-medium text-gray-700 mb-1">
          Produto <span className="text-red-500">*</span>
        </label>
        <select id="produto_id" name="produto_id" required
          value={produtoId}
          onChange={(e) => setProdutoId(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="" disabled>Selecione o produto…</option>
          {produtos.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
        {produtoSelecionado && (
          <p className="text-xs text-gray-500 mt-1">
            Estoque atual: <strong>{Number(produtoSelecionado.estoque_atual).toLocaleString('pt-BR')} {produtoSelecionado.unidade}</strong>
          </p>
        )}
      </div>

      {/* Tipo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de movimentação</label>
        <div className="grid grid-cols-3 gap-2">
          {(['entrada','saida','ajuste'] as MovimentacaoTipo[]).map((t) => (
            <label key={t}
              className={`flex flex-col items-center gap-1 cursor-pointer rounded-xl border-2 px-3 py-3 text-sm transition-colors ${
                tipo === t ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}>
              <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} className="sr-only" />
              <span className="font-semibold">{TIPO_MOV_LABEL[t]}</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">{TIPO_DESC[tipo]}</p>
      </div>

      {/* Quantidade */}
      <div>
        <label htmlFor="quantidade" className="block text-sm font-medium text-gray-700 mb-1">
          {tipo === 'ajuste' ? 'Novo valor do estoque' : 'Quantidade'}
          {produtoSelecionado && <span className="text-gray-400 ml-1">({produtoSelecionado.unidade})</span>}
          <span className="text-red-500 ml-1">*</span>
        </label>
        <input id="quantidade" name="quantidade" type="number" min="0.01" step="0.01" required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {/* Observação */}
      <div>
        <label htmlFor="observacao" className="block text-sm font-medium text-gray-700 mb-1">Observação</label>
        <textarea id="observacao" name="observacao" rows={2}
          placeholder="Ex: Compra nota fiscal 1234, uso na OS #1001…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {isPending ? 'Registrando…' : 'Registrar movimentação'}
        </button>
        <Link href="/estoque?tab=movimentacoes"
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          Cancelar
        </Link>
      </div>
    </form>
  )
}
