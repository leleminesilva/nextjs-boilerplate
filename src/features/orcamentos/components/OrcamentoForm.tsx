'use client'

import { useActionState, useState, useId } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Trash2 } from 'lucide-react'
import { criarOrcamento, atualizarOrcamento } from '../actions'
import type { ActionResult, ItemFormState, OrcamentoComItens } from '../types'
import type { ClienteRow } from '@/types/supabase'

type ClienteOption = Pick<ClienteRow, 'id' | 'nome' | 'tipo'>

interface OrcamentoFormProps {
  clientes: ClienteOption[]
  orcamento?: OrcamentoComItens
}

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function ItemRow({
  item,
  onChange,
  onRemove,
}: {
  item: ItemFormState
  onChange: (updated: ItemFormState) => void
  onRemove: () => void
}) {
  const itemTotal = item.quantidade * item.valor_unitario

  return (
    <tr className="group">
      <td className="py-2 pr-2">
        <input
          type="text"
          value={item.descricao}
          onChange={(e) => onChange({ ...item, descricao: e.target.value })}
          placeholder="Descrição do item…"
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </td>
      <td className="py-2 px-2 w-24">
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={item.quantidade}
          onChange={(e) => onChange({ ...item, quantidade: parseFloat(e.target.value) || 0 })}
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </td>
      <td className="py-2 px-2 w-32">
        <input
          type="number"
          min="0"
          step="0.01"
          value={item.valor_unitario}
          onChange={(e) => onChange({ ...item, valor_unitario: parseFloat(e.target.value) || 0 })}
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </td>
      <td className="py-2 pl-2 w-28 text-right text-sm font-medium text-gray-700">
        {formatBRL(itemTotal)}
      </td>
      <td className="py-2 pl-2 w-8">
        <button
          type="button"
          onClick={onRemove}
          className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
          title="Remover item"
        >
          <Trash2 size={14} />
        </button>
      </td>
    </tr>
  )
}

export function OrcamentoForm({ clientes, orcamento }: OrcamentoFormProps) {
  const uid = useId()
  const router = useRouter()
  const isEdit = !!orcamento

  const boundAction = isEdit
    ? atualizarOrcamento.bind(null, orcamento.id)
    : criarOrcamento

  const [state, action, isPending] = useActionState<ActionResult, FormData>(boundAction, null)

  const [items, setItems] = useState<ItemFormState[]>(() =>
    orcamento?.itens.map((i) => ({
      localId:        i.id,
      descricao:      i.descricao,
      quantidade:     Number(i.quantidade),
      valor_unitario: Number(i.valor_unitario),
    })) ?? []
  )

  const [desconto, setDesconto] = useState(
    orcamento ? Number(orcamento.desconto) : 0
  )

  const subtotal = items.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0)
  const total    = Math.max(0, subtotal - desconto)

  function addItem() {
    setItems((prev) => [
      ...prev,
      { localId: `${uid}-${prev.length}`, descricao: '', quantidade: 1, valor_unitario: 0 },
    ])
  }

  function updateItem(localId: string, updated: ItemFormState) {
    setItems((prev) => prev.map((i) => (i.localId === localId ? updated : i)))
  }

  function removeItem(localId: string) {
    setItems((prev) => prev.filter((i) => i.localId !== localId))
  }

  return (
    <form action={action} className="space-y-6">
      {/* Hidden fields — submitted as JSON */}
      <input type="hidden" name="itens"    value={JSON.stringify(items)} />
      <input type="hidden" name="subtotal" value={subtotal.toFixed(2)} />
      <input type="hidden" name="total"    value={total.toFixed(2)} />

      {state && 'error' in state && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {state && 'success' in state && state.success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Orçamento atualizado com sucesso.
        </div>
      )}

      {/* Cliente */}
      <div>
        <label htmlFor="cliente_id" className="block text-sm font-medium text-gray-700 mb-1">
          Cliente <span className="text-red-500">*</span>
        </label>
        {isEdit ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
            {orcamento.cliente.nome}
          </div>
        ) : (
          <select
            id="cliente_id"
            name="cliente_id"
            required
            defaultValue=""
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="" disabled>Selecione o cliente…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        )}
      </div>

      {/* Itens */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Itens</span>
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus size={15} />
            Adicionar item
          </button>
        </div>

        <div className="rounded-xl border border-gray-200 overflow-hidden">
          {items.length === 0 ? (
            <div
              onClick={addItem}
              className="py-10 text-center text-sm text-gray-400 hover:text-blue-600 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              Clique para adicionar o primeiro item
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-gray-600">Descrição</th>
                  <th className="px-3 py-2 text-right font-medium text-gray-600">Qtd</th>
                  <th className="px-3 py-2 text-right font-medium text-gray-600">Valor Unit.</th>
                  <th className="px-3 py-2 text-right font-medium text-gray-600">Total</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 px-3">
                {items.map((item) => (
                  <ItemRow
                    key={item.localId}
                    item={item}
                    onChange={(updated) => updateItem(item.localId, updated)}
                    onRemove={() => removeItem(item.localId)}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Totais */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span>{formatBRL(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-gray-600">
          <label htmlFor="desconto" className="shrink-0">Desconto (R$)</label>
          <input
            id="desconto"
            name="desconto"
            type="number"
            min="0"
            step="0.01"
            value={desconto}
            onChange={(e) => setDesconto(parseFloat(e.target.value) || 0)}
            className="w-32 rounded-lg border border-gray-300 px-3 py-1 text-right focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <div className="flex justify-between font-semibold text-gray-900 text-base border-t border-gray-200 pt-2 mt-1">
          <span>Total</span>
          <span>{formatBRL(total)}</span>
        </div>
      </div>

      {/* Observações */}
      <div>
        <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700 mb-1">
          Observações
        </label>
        <textarea
          id="observacoes"
          name="observacoes"
          rows={3}
          defaultValue={orcamento?.observacoes ?? ''}
          placeholder="Condições de pagamento, prazo de entrega, validade do orçamento…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Criar orçamento'}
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
            href="/orcamentos"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </Link>
        )}
      </div>
    </form>
  )
}
