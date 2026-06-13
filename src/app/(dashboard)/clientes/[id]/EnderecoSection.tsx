'use client'

import { useState, useActionState, useEffect, useRef } from 'react'
import { MapPin, Plus, Trash2, Loader2 } from 'lucide-react'
import { criarEndereco, excluirEndereco } from '@/features/clientes/actions'
import type { EnderecoRow } from '@/types/supabase'
import type { ActionResult } from '@/features/clientes/types'

const TIPO_ENDERECO_LABEL: Record<string, string> = {
  residencial: 'Residencial',
  comercial: 'Comercial',
  obra: 'Obra',
  outros: 'Outros',
}

const ESTADOS_BR = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
]

interface EnderecoSectionProps {
  clienteId: string
  enderecos: EnderecoRow[]
}

function NovoEnderecoForm({ clienteId }: { clienteId: string }) {
  const boundAction = criarEndereco.bind(null, clienteId)
  const [state, action, isPending] = useActionState<ActionResult, FormData>(boundAction, null)
  const [open, setOpen] = useState(false)
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)

  // Refs for DOM-based auto-fill (uncontrolled inputs)
  const logradouroRef = useRef<HTMLInputElement>(null)
  const bairroRef    = useRef<HTMLInputElement>(null)
  const cidadeRef    = useRef<HTMLInputElement>(null)
  const estadoRef    = useRef<HTMLSelectElement>(null)

  const success = state && 'success' in state && state.success
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (success) setOpen(false) }, [success])

  async function handleCepBlur(e: React.FocusEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, '')
    if (raw.length !== 8) return
    setCepLoading(true)
    setCepError(null)
    try {
      const res  = await fetch(`https://viacep.com.br/ws/${raw}/json/`)
      const data = await res.json()
      if (data.erro) {
        setCepError('CEP não encontrado.')
        return
      }
      if (logradouroRef.current) logradouroRef.current.value = data.logradouro ?? ''
      if (bairroRef.current)     bairroRef.current.value     = data.bairro     ?? ''
      if (cidadeRef.current)     cidadeRef.current.value     = data.localidade ?? ''
      if (estadoRef.current)     estadoRef.current.value     = data.uf         ?? ''
    } catch {
      setCepError('Erro ao consultar CEP.')
    } finally {
      setCepLoading(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        <Plus size={16} />
        Adicionar endereço
      </button>
    )
  }

  return (
    <form action={action} className="border border-gray-200 rounded-xl p-5 space-y-4 bg-gray-50">
      <h3 className="text-sm font-semibold text-gray-900">Novo endereço</h3>

      {state && 'error' in state && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* CEP — preenchimento automático via ViaCEP */}
        <div className="relative">
          <label className="block text-xs font-medium text-gray-600 mb-1">CEP</label>
          <input
            name="cep"
            placeholder="00000-000"
            maxLength={9}
            onBlur={handleCepBlur}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
          />
          {cepLoading && (
            <Loader2 size={14} className="absolute right-2.5 top-[2.1rem] text-gray-400 animate-spin" />
          )}
          {cepError && <p className="text-xs text-red-500 mt-0.5">{cepError}</p>}
        </div>

        <div className="col-span-2 sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Logradouro *</label>
          <input
            ref={logradouroRef}
            name="logradouro"
            required
            placeholder="Rua, Av., Travessa…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Número</label>
          <input name="numero" placeholder="123"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Complemento</label>
          <input name="complemento" placeholder="Apto, Sala…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Bairro</label>
          <input ref={bairroRef} name="bairro"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Cidade *</label>
          <input ref={cidadeRef} name="cidade" required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Estado *</label>
          <select ref={estadoRef} name="estado" required defaultValue=""
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="" disabled>UF</option>
            {ESTADOS_BR.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
          <select name="tipo" defaultValue="residencial"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {Object.entries(TIPO_ENDERECO_LABEL).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={isPending}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {isPending ? 'Salvando…' : 'Salvar endereço'}
        </button>
        <button type="button" onClick={() => setOpen(false)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white transition-colors">
          Cancelar
        </button>
      </div>
    </form>
  )
}

function EnderecoCard({ endereco, clienteId }: { endereco: EnderecoRow; clienteId: string }) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    await excluirEndereco(endereco.id, clienteId)
  }

  const linhas = [
    [endereco.logradouro, endereco.numero].filter(Boolean).join(', '),
    [endereco.complemento, endereco.bairro].filter(Boolean).join(' · '),
    [endereco.cep, endereco.cidade, endereco.estado].filter(Boolean).join(' · '),
  ].filter(Boolean)

  return (
    <div className="flex items-start justify-between rounded-lg border border-gray-200 bg-white px-4 py-3">
      <div className="flex items-start gap-3">
        <MapPin size={16} className="mt-0.5 text-gray-400 shrink-0" />
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-medium text-gray-700">
              {TIPO_ENDERECO_LABEL[endereco.tipo] ?? endereco.tipo}
            </span>
            {endereco.principal && (
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                Principal
              </span>
            )}
          </div>
          {linhas.map((l, i) => (
            <p key={i} className="text-sm text-gray-700">{l}</p>
          ))}
        </div>
      </div>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="ml-4 p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors"
        title="Excluir endereço"
      >
        <Trash2 size={15} />
      </button>
    </div>
  )
}

export function EnderecoSection({ clienteId, enderecos }: EnderecoSectionProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <h2 className="text-base font-semibold text-gray-900">Endereços</h2>

      {enderecos.length === 0 ? (
        <p className="text-sm text-gray-600">Nenhum endereço cadastrado.</p>
      ) : (
        <div className="space-y-2">
          {enderecos.map((e) => (
            <EnderecoCard key={e.id} endereco={e} clienteId={clienteId} />
          ))}
        </div>
      )}

      <NovoEnderecoForm clienteId={clienteId} />
    </div>
  )
}
