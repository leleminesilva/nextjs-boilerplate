'use client'

import { useActionState } from 'react'
import { Plus } from 'lucide-react'
import { gerarPedidoFabrica } from '../actions'
import type { ActionResult } from '../types'

interface Props {
  osId: string
  disabled?: boolean
}

export function GerarPedidoForm({ osId, disabled }: Props) {
  const [state, formAction] = useActionState(
    async (_prev: ActionResult, formData: FormData): Promise<ActionResult> => {
      const fornecedor = formData.get('fornecedor') as string
      return gerarPedidoFabrica(osId, fornecedor)
    },
    null
  )

  return (
    <form action={formAction} className="flex gap-2">
      <input
        name="fornecedor"
        placeholder="Nome do fornecedor"
        required
        disabled={disabled}
        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-100"
      />
      <button
        type="submit"
        disabled={disabled}
        className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
      >
        <Plus size={15} />
        Gerar Pedido
      </button>
      {state && 'error' in state && (
        <p className="text-sm text-red-600 self-center">{state.error}</p>
      )}
    </form>
  )
}
