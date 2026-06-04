'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { criarCliente, atualizarCliente } from '../actions'
import type { ActionResult, ClienteRow } from '../types'

interface ClienteFormProps {
  cliente?: ClienteRow
}

export function ClienteForm({ cliente }: ClienteFormProps) {
  const router = useRouter()
  const isEdit = !!cliente

  const boundAction = isEdit
    ? atualizarCliente.bind(null, cliente.id)
    : criarCliente

  const [state, action, isPending] = useActionState<ActionResult, FormData>(
    boundAction,
    null
  )

  const successState = state && 'success' in state && state.success

  return (
    <form action={action} className="space-y-6">
      {state && 'error' in state && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {successState && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Cliente atualizado com sucesso.
        </div>
      )}

      {/* Tipo */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-2">Tipo de pessoa</legend>
        <div className="flex gap-4">
          {(['pessoa_fisica', 'pessoa_juridica'] as const).map((tipo) => (
            <label key={tipo} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="tipo"
                value={tipo}
                defaultChecked={(cliente?.tipo ?? 'pessoa_fisica') === tipo}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                {tipo === 'pessoa_fisica' ? 'Pessoa Física' : 'Pessoa Jurídica'}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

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
          defaultValue={cliente?.nome}
          placeholder="Nome completo ou razão social"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* CPF / CNPJ */}
      <div>
        <label htmlFor="cpf_cnpj" className="block text-sm font-medium text-gray-700 mb-1">
          CPF / CNPJ
        </label>
        <input
          id="cpf_cnpj"
          name="cpf_cnpj"
          type="text"
          defaultValue={cliente?.cpf_cnpj ?? ''}
          placeholder="000.000.000-00 ou 00.000.000/0001-00"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Email + Telefone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={cliente?.email ?? ''}
            placeholder="cliente@exemplo.com"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 mb-1">
            Telefone
          </label>
          <input
            id="telefone"
            name="telefone"
            type="tel"
            defaultValue={cliente?.telefone ?? ''}
            placeholder="(00) 00000-0000"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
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
          defaultValue={cliente?.observacoes ?? ''}
          placeholder="Informações adicionais sobre o cliente…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Criar cliente'}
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
            href="/clientes"
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </Link>
        )}
      </div>
    </form>
  )
}
