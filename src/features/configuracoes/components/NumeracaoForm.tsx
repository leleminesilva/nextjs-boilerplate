'use client'

import { useActionState } from 'react'
import { Save, Loader2, CheckCircle2 } from 'lucide-react'
import { salvarPrefixos, type NumeracaoResult } from '../actions/numeracao.actions'

const INITIAL: NumeracaoResult = { success: true }

interface NumeracaoFormProps {
  prefixoOrcamento: string
  prefixoOs: string
  prefixoPedido: string
}

export function NumeracaoForm({ prefixoOrcamento, prefixoOs, prefixoPedido }: NumeracaoFormProps) {
  const [state, dispatch, isPending] = useActionState(salvarPrefixos, INITIAL)

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-5">
      <h2 className="text-base font-semibold text-gray-900">Prefixos de Numeração</h2>

      <form action={dispatch} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: 'prefixo_orcamento', label: 'Orçamento',       defaultValue: prefixoOrcamento, placeholder: 'ORC' },
            { name: 'prefixo_os',        label: 'Ordem de Serviço', defaultValue: prefixoOs,        placeholder: 'OS' },
            { name: 'prefixo_pedido',    label: 'Pedido Fábrica',   defaultValue: prefixoPedido,    placeholder: 'PED' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prefixo — {field.label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  name={field.name}
                  type="text"
                  defaultValue={field.defaultValue}
                  placeholder={field.placeholder}
                  maxLength={10}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-400 whitespace-nowrap">-0001</span>
              </div>
            </div>
          ))}
        </div>

        {'error' in state && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
        )}

        {'success' in state && state.success && (
          <p className="flex items-center gap-1.5 text-sm text-green-600">
            <CheckCircle2 size={15} /> Configurações salvas com sucesso.
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {isPending ? 'Salvando...' : 'Salvar prefixos'}
          </button>
        </div>
      </form>
    </div>
  )
}
