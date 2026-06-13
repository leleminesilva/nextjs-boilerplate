'use client'

import { useActionState } from 'react'
import { Loader2, CheckCircle, ImagePlus } from 'lucide-react'
import type { EmpresaRow, ActionResult } from '../types'

const ESTADOS_BR = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA',
  'MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN',
  'RS','RO','RR','SC','SP','SE','TO',
]

interface Props {
  empresa: EmpresaRow
  isAdmin: boolean
  action: (_prev: ActionResult, formData: FormData) => Promise<ActionResult>
}

export function EmpresaForm({ empresa, isAdmin, action }: Props) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(action, null)

  const field =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed'

  return (
    <form action={formAction} className="space-y-6 max-w-3xl">
      {/* Dados principais */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Dados da empresa</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Razão Social <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="razao_social"
              required
              disabled={!isAdmin}
              defaultValue={empresa.razao_social}
              className={field}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome Fantasia
            </label>
            <input
              type="text"
              name="nome_fantasia"
              disabled={!isAdmin}
              defaultValue={empresa.nome_fantasia ?? ''}
              className={field}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CNPJ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="cnpj"
              required
              disabled={!isAdmin}
              defaultValue={empresa.cnpj}
              placeholder="00.000.000/0000-00"
              className={field}
            />
          </div>
        </div>
      </div>

      {/* Contato */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Contato</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
            <input
              type="text"
              name="telefone"
              disabled={!isAdmin}
              defaultValue={empresa.telefone ?? ''}
              placeholder="(00) 0 0000-0000"
              className={field}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
            <input
              type="email"
              name="email"
              disabled={!isAdmin}
              defaultValue={empresa.email ?? ''}
              className={field}
            />
          </div>
        </div>
      </div>

      {/* Endereço */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Endereço</h2>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 sm:col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
            <input
              type="text"
              name="cep"
              disabled={!isAdmin}
              defaultValue={empresa.cep ?? ''}
              placeholder="00000-000"
              className={field}
            />
          </div>

          <div className="col-span-12 sm:col-span-9">
            <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
            <input
              type="text"
              name="endereco"
              disabled={!isAdmin}
              defaultValue={empresa.endereco ?? ''}
              className={field}
            />
          </div>

          <div className="col-span-4 sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
            <input
              type="text"
              name="numero"
              disabled={!isAdmin}
              defaultValue={empresa.numero ?? ''}
              className={field}
            />
          </div>

          <div className="col-span-8 sm:col-span-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
            <input
              type="text"
              name="bairro"
              disabled={!isAdmin}
              defaultValue={empresa.bairro ?? ''}
              className={field}
            />
          </div>

          <div className="col-span-8 sm:col-span-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
            <input
              type="text"
              name="cidade"
              disabled={!isAdmin}
              defaultValue={empresa.cidade ?? ''}
              className={field}
            />
          </div>

          <div className="col-span-4 sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              name="estado"
              disabled={!isAdmin}
              defaultValue={empresa.estado ?? ''}
              className={field}
            >
              <option value="">—</option>
              {ESTADOS_BR.map((uf) => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>

          <div className="col-span-12">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Complemento
            </label>
            <input
              type="text"
              name="complemento"
              disabled={!isAdmin}
              defaultValue={empresa.complemento ?? ''}
              placeholder="Sala, loja, andar…"
              className={field}
            />
          </div>
        </div>
      </div>

      {/* Logotipo — placeholder */}
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
        <div className="flex items-center gap-3">
          <ImagePlus size={20} className="text-gray-400" strokeWidth={1.5} />
          <div>
            <p className="text-sm font-medium text-gray-600">Logotipo da empresa</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Upload de logotipo estará disponível em breve.
            </p>
          </div>
        </div>
      </div>

      {/* Feedback */}
      {state && 'error' in state && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
      )}
      {state && 'success' in state && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle size={16} />
          Dados da empresa atualizados com sucesso.
        </div>
      )}

      {isAdmin && (
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isPending && <Loader2 size={14} className="animate-spin" />}
          {isPending ? 'Salvando…' : 'Salvar alterações'}
        </button>
      )}
    </form>
  )
}
