'use client'

import { useActionState, useState, useId } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Trash2 } from 'lucide-react'
import { criarOrcamento, atualizarOrcamento } from '../actions'
import type {
  ActionResult,
  ItemFormState,
  OrcamentoComItens,
  ProdutoOrcamentoSelectOption,
} from '../types'
import type { ClienteRow } from '@/types/supabase'

type ClienteOption = Pick<ClienteRow, 'id' | 'nome' | 'tipo'>

interface OrcamentoFormProps {
  clientes: ClienteOption[]
  orcamento?: OrcamentoComItens
  produtosOrcamento?: ProdutoOrcamentoSelectOption[]
}

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function ItemRow({
  item,
  produtos,
  onChange,
  onRemove,
}: {
  item: ItemFormState
  produtos: ProdutoOrcamentoSelectOption[]
  onChange: (updated: ItemFormState) => void
  onRemove: () => void
}) {
  const hasDims = item.largura !== '' || item.altura !== ''
  const itemTotal = item.quantidade * item.valor_unitario

  function handleProdutoChange(produtoId: string) {
    if (!produtoId) {
      onChange({ ...item, produto_orcamento_id: null, valor_m2: null })
      return
    }
    const p = produtos.find((x) => x.id === produtoId)
    if (!p) return
    const largura = parseFloat(item.largura) || 0
    const altura  = parseFloat(item.altura)  || 0
    const area    = largura > 0 && altura > 0 ? Math.round(largura * altura * 10000) / 10000 : null
    const valorUnitario = area !== null ? Math.round(area * p.valor_m2 * 100) / 100 : item.valor_unitario
    onChange({
      ...item,
      produto_orcamento_id: produtoId,
      descricao:      item.descricao || p.nome,
      valor_m2:       p.valor_m2,
      area,
      valor_unitario: valorUnitario,
    })
  }

  function handleDimChange(field: 'largura' | 'altura', val: string) {
    const next = { ...item, [field]: val }
    const largura = parseFloat(field === 'largura' ? val : item.largura) || 0
    const altura  = parseFloat(field === 'altura'  ? val : item.altura)  || 0
    if (largura > 0 && altura > 0 && next.valor_m2 !== null) {
      const area = Math.round(largura * altura * 10000) / 10000
      next.area           = area
      next.valor_unitario = Math.round(area * next.valor_m2 * 100) / 100
    } else {
      next.area = null
    }
    onChange(next)
  }

  return (
    <div className="group border border-gray-200 rounded-xl p-4 space-y-3 bg-white">
      {/* Linha 1: produto + descrição + remover */}
      <div className="flex items-start gap-3">
        {produtos.length > 0 && (
          <div className="flex-1 min-w-0">
            <label className="block text-xs font-medium text-gray-700 mb-1">Produto do catálogo</label>
            <select
              value={item.produto_orcamento_id ?? ''}
              onChange={(e) => handleProdutoChange(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Sem produto (livre)</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — {formatBRL(p.valor_m2)}/m²
                </option>
              ))}
            </select>
          </div>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="mt-5 p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
          title="Remover item"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Linha 2: descrição */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Descrição</label>
        <input
          type="text"
          value={item.descricao}
          onChange={(e) => onChange({ ...item, descricao: e.target.value })}
          placeholder="Descrição do item…"
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Linha 3: dimensões + qtd + valor */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Largura (m)</label>
          <input
            type="number"
            min="0"
            step="0.001"
            value={item.largura}
            onChange={(e) => handleDimChange('largura', e.target.value)}
            placeholder="0.000"
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Altura (m)</label>
          <input
            type="number"
            min="0"
            step="0.001"
            value={item.altura}
            onChange={(e) => handleDimChange('altura', e.target.value)}
            placeholder="0.000"
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Qtd</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={item.quantidade}
            onChange={(e) => onChange({ ...item, quantidade: parseFloat(e.target.value) || 1 })}
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            {hasDims ? 'Valor unit. (calculado)' : 'Valor unitário (R$)'}
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={item.valor_unitario}
            readOnly={hasDims && item.valor_m2 !== null}
            onChange={(e) => onChange({ ...item, valor_unitario: parseFloat(e.target.value) || 0 })}
            className={`w-full rounded-lg border px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasDims && item.valor_m2 !== null
                ? 'bg-gray-50 border-gray-200 text-gray-600'
                : 'border-gray-300'
            }`}
          />
        </div>
      </div>

      {/* Linha 4: resumo área + total */}
      <div className="flex items-center justify-between text-xs text-gray-600 pt-1">
        <span>
          {item.area !== null
            ? `Área: ${item.area.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} m²`
            : hasDims
            ? 'Preencha largura e altura para calcular a área'
            : ''}
        </span>
        <span className="font-semibold text-gray-700 text-sm">
          Total: {formatBRL(itemTotal)}
        </span>
      </div>
    </div>
  )
}

export function OrcamentoForm({ clientes, orcamento, produtosOrcamento = [] }: OrcamentoFormProps) {
  const uid = useId()
  const router = useRouter()
  const isEdit = !!orcamento

  const boundAction = isEdit
    ? atualizarOrcamento.bind(null, orcamento.id)
    : criarOrcamento

  const [state, action, isPending] = useActionState<ActionResult, FormData>(boundAction, null)

  const [items, setItems] = useState<ItemFormState[]>(() =>
    orcamento?.itens.map((i) => ({
      localId:              i.id,
      produto_orcamento_id: i.produto_orcamento_id ?? null,
      largura:              i.largura != null ? String(i.largura) : '',
      altura:               i.altura  != null ? String(i.altura)  : '',
      area:                 i.area    != null ? Number(i.area)    : null,
      valor_m2:             i.valor_m2 != null ? Number(i.valor_m2) : null,
      descricao:            i.descricao,
      quantidade:           Number(i.quantidade),
      valor_unitario:       Number(i.valor_unitario),
    })) ?? []
  )

  const [instalacao,    setInstalacao]    = useState(orcamento ? Number(orcamento.instalacao)    : 0)
  const [frete,         setFrete]         = useState(orcamento ? Number(orcamento.frete)         : 0)
  const [desconto,      setDesconto]      = useState(orcamento ? Number(orcamento.desconto)      : 0)
  const [validadeDias,  setValidadeDias]  = useState(orcamento ? Number(orcamento.validade_dias) : 15)

  const subtotal = items.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0)
  const total    = Math.max(0, subtotal + instalacao + frete - desconto)

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        localId:              `${uid}-${prev.length}`,
        produto_orcamento_id: null,
        largura:              '',
        altura:               '',
        area:                 null,
        valor_m2:             null,
        descricao:            '',
        quantidade:           1,
        valor_unitario:       0,
      },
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
      {/* Hidden fields — serialized state */}
      <input type="hidden" name="itens"      value={JSON.stringify(items)} />
      <input type="hidden" name="subtotal"   value={subtotal.toFixed(2)} />
      <input type="hidden" name="instalacao" value={instalacao.toFixed(2)} />
      <input type="hidden" name="frete"      value={frete.toFixed(2)} />
      <input type="hidden" name="total"      value={total.toFixed(2)} />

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
        <div className="flex items-center justify-between mb-3">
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

        {items.length === 0 ? (
          <div
            onClick={addItem}
            className="rounded-xl border-2 border-dashed border-gray-200 py-10 text-center text-sm text-gray-600 hover:text-blue-600 hover:border-blue-300 cursor-pointer transition-colors"
          >
            Clique para adicionar o primeiro item
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <ItemRow
                key={item.localId}
                item={item}
                produtos={produtosOrcamento}
                onChange={(updated) => updateItem(item.localId, updated)}
                onRemove={() => removeItem(item.localId)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Totais */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-medium">{formatBRL(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-gray-600">
          <label htmlFor="instalacao" className="shrink-0">Instalação (R$)</label>
          <input
            id="instalacao"
            name="instalacao"
            type="number"
            min="0"
            step="0.01"
            value={instalacao}
            onChange={(e) => setInstalacao(parseFloat(e.target.value) || 0)}
            className="w-32 rounded-lg border border-gray-300 px-3 py-1 text-right focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <div className="flex items-center justify-between text-gray-600">
          <label htmlFor="frete" className="shrink-0">Frete (R$)</label>
          <input
            id="frete"
            name="frete"
            type="number"
            min="0"
            step="0.01"
            value={frete}
            onChange={(e) => setFrete(parseFloat(e.target.value) || 0)}
            className="w-32 rounded-lg border border-gray-300 px-3 py-1 text-right focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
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
        <div className="flex justify-between font-semibold text-gray-900 text-base border-t border-gray-200 pt-3 mt-1">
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

      {/* Validade */}
      <div>
        <label htmlFor="validade_dias" className="block text-sm font-medium text-gray-700 mb-2">
          Validade do orçamento
        </label>
        <div className="flex items-center gap-3 flex-wrap">
          {[7, 15, 30, 60].map((dias) => (
            <button
              key={dias}
              type="button"
              onClick={() => setValidadeDias(dias)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                validadeDias === dias
                  ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {dias} dias
            </button>
          ))}
          <input
            id="validade_dias"
            name="validade_dias"
            type="number"
            min="1"
            max="365"
            value={validadeDias}
            onChange={(e) => setValidadeDias(parseInt(e.target.value) || 15)}
            className="w-24 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-600">dias</span>
        </div>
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
