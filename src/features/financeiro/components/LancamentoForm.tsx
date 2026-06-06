'use client'

import { useActionState, useTransition, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Trash2 } from 'lucide-react'
import { criarLancamento, atualizarLancamento, excluirLancamento } from '../actions'
import type { ActionResult, LancamentoRow, LancamentoTipo, LancamentoStatus } from '../types'
import { STATUS_LABEL } from '../types'
import type { ClienteRow } from '@/types/supabase'

type ClienteOption = Pick<ClienteRow, 'id' | 'nome'>

interface LancamentoFormProps {
  clientes: ClienteOption[]
  lancamento?: LancamentoRow
  defaultTipo?: LancamentoTipo
}

export function LancamentoForm({ clientes, lancamento, defaultTipo = 'receita' }: LancamentoFormProps) {
  const router = useRouter()
  const isEdit = !!lancamento

  const boundAction = isEdit
    ? atualizarLancamento.bind(null, lancamento.id)
    : criarLancamento

  const [state, action, isPending] = useActionState<ActionResult, FormData>(boundAction, null)
  const [deleting, startDelete] = useTransition()
  const [tipo, setTipo] = useState<LancamentoTipo>(
    (lancamento?.tipo as LancamentoTipo) ?? defaultTipo
  )
  const [status, setStatus] = useState<LancamentoStatus>(
    (lancamento?.status as LancamentoStatus) ?? 'aberto'
  )

  function handleDelete() {
    if (!confirm('Excluir este lançamento?')) return
    startDelete(async () => { await excluirLancamento(lancamento!.id) })
  }

  return (
    <form action={action} className="space-y-5">
      {state && 'error' in state && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state && 'success' in state && state.success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Lançamento atualizado.
        </div>
      )}

      {/* Tipo */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-2">Tipo</legend>
        <div className="flex gap-4">
          {(['receita','despesa'] as LancamentoTipo[]).map((t) => (
            <label key={t} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio" name="tipo" value={t}
                checked={tipo === t}
                onChange={() => setTipo(t)}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                {t === 'receita' ? 'Receita (a receber)' : 'Despesa (a pagar)'}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Cliente (só para receita) */}
      {tipo === 'receita' && (
        <div>
          <label htmlFor="cliente_id" className="block text-sm font-medium text-gray-700 mb-1">
            Cliente
          </label>
          <select id="cliente_id" name="cliente_id"
            defaultValue={lancamento?.cliente_id ?? ''}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Sem cliente vinculado</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
      )}

      {/* Descrição */}
      <div>
        <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
          Descrição <span className="text-red-500">*</span>
        </label>
        <input id="descricao" name="descricao" type="text" required
          defaultValue={lancamento?.descricao}
          placeholder={tipo === 'receita' ? 'Ex: Serviço de instalação' : 'Ex: Aluguel sala'}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Valor + Vencimento */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="valor" className="block text-sm font-medium text-gray-700 mb-1">
            Valor (R$) <span className="text-red-500">*</span>
          </label>
          <input id="valor" name="valor" type="number" min="0.01" step="0.01" required
            defaultValue={lancamento ? Number(lancamento.valor) : ''}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="vencimento" className="block text-sm font-medium text-gray-700 mb-1">
            Vencimento <span className="text-red-500">*</span>
          </label>
          <input id="vencimento" name="vencimento" type="date" required
            defaultValue={lancamento?.vencimento ?? ''}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Status + Data pagamento */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select id="status" name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as LancamentoStatus)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {(Object.entries(STATUS_LABEL) as [LancamentoStatus, string][]).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        {status === 'pago' && (
          <div>
            <label htmlFor="data_pagamento" className="block text-sm font-medium text-gray-700 mb-1">
              Data do pagamento
            </label>
            <input id="data_pagamento" name="data_pagamento" type="date"
              defaultValue={lancamento?.data_pagamento ?? new Date().toISOString().split('T')[0]}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
      </div>

      {/* Observações */}
      <div>
        <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700 mb-1">
          Observações
        </label>
        <textarea id="observacoes" name="observacoes" rows={2}
          defaultValue={lancamento?.observacoes ?? ''}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {isPending ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Criar lançamento'}
        </button>
        {isEdit ? (
          <button type="button" onClick={() => router.back()}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
        ) : (
          <Link href="/financeiro"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </Link>
        )}
        {isEdit && (
          <button type="button" onClick={handleDelete} disabled={deleting}
            className="ml-auto flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors">
            <Trash2 size={14} />
            {deleting ? 'Excluindo…' : 'Excluir'}
          </button>
        )}
      </div>
    </form>
  )
}
