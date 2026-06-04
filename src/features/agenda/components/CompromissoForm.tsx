'use client'

import { useActionState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Trash2 } from 'lucide-react'
import { criarCompromisso, atualizarCompromisso, excluirCompromisso } from '../actions'
import type { ActionResult, CompromissoRow, CompromissoStatus } from '../types'
import { STATUS_LABEL } from '../types'
import type { ClienteRow } from '@/types/supabase'

type ClienteOption = Pick<ClienteRow, 'id' | 'nome'>

interface CompromissoFormProps {
  clientes: ClienteOption[]
  compromisso?: CompromissoRow
}

function splitDataHora(iso: string) {
  const d = new Date(iso)
  const pad = (n: number) => n.toString().padStart(2, '0')
  const data = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const hora = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  return { data, hora }
}

export function CompromissoForm({ clientes, compromisso }: CompromissoFormProps) {
  const router = useRouter()
  const isEdit = !!compromisso

  const boundAction = isEdit
    ? atualizarCompromisso.bind(null, compromisso.id)
    : criarCompromisso

  const [state, action, isPending] = useActionState<ActionResult, FormData>(boundAction, null)
  const [deleting, startDelete] = useTransition()

  const defaultDataHora = compromisso ? splitDataHora(compromisso.data_hora) : null

  function handleDelete() {
    if (!confirm('Excluir este compromisso?')) return
    startDelete(async () => { await excluirCompromisso(compromisso!.id) })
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
          Compromisso atualizado.
        </div>
      )}

      {/* Cliente */}
      <div>
        <label htmlFor="cliente_id" className="block text-sm font-medium text-gray-700 mb-1">
          Cliente <span className="text-red-500">*</span>
        </label>
        <select
          id="cliente_id" name="cliente_id" required
          defaultValue={compromisso?.cliente_id ?? ''}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="" disabled>Selecione o cliente…</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </div>

      {/* Título */}
      <div>
        <label htmlFor="titulo" className="block text-sm font-medium text-gray-700 mb-1">
          Título <span className="text-red-500">*</span>
        </label>
        <input
          id="titulo" name="titulo" type="text" required
          defaultValue={compromisso?.titulo}
          placeholder="Ex: Medição apartamento João Silva"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Data + Hora */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="data" className="block text-sm font-medium text-gray-700 mb-1">
            Data <span className="text-red-500">*</span>
          </label>
          <input
            id="data" name="data" type="date" required
            defaultValue={defaultDataHora?.data ?? ''}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="hora" className="block text-sm font-medium text-gray-700 mb-1">
            Hora <span className="text-red-500">*</span>
          </label>
          <input
            id="hora" name="hora" type="time" required
            defaultValue={defaultDataHora?.hora ?? ''}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Descrição */}
      <div>
        <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
          Descrição
        </label>
        <textarea
          id="descricao" name="descricao" rows={3}
          defaultValue={compromisso?.descricao ?? ''}
          placeholder="Detalhes, endereço, observações…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Status — só na edição */}
      {isEdit && (
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            id="status" name="status"
            defaultValue={compromisso.status as CompromissoStatus}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {(Object.entries(STATUS_LABEL) as [CompromissoStatus, string][]).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit" disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Criar compromisso'}
        </button>
        {isEdit ? (
          <button type="button" onClick={() => router.back()}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
        ) : (
          <Link href="/agenda"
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
