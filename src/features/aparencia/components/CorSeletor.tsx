'use client'

import { useState, useTransition } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { salvarCorPrimaria } from '../actions/aparencia.actions'
import type { CorPrimaria } from '../types'

const CORES: { value: CorPrimaria; label: string; bg: string; ring: string }[] = [
  { value: 'blue',   label: 'Azul',    bg: 'bg-blue-600',   ring: 'ring-blue-600' },
  { value: 'green',  label: 'Verde',   bg: 'bg-green-600',  ring: 'ring-green-600' },
  { value: 'red',    label: 'Vermelho',bg: 'bg-red-600',    ring: 'ring-red-600' },
  { value: 'purple', label: 'Roxo',    bg: 'bg-purple-600', ring: 'ring-purple-600' },
  { value: 'orange', label: 'Laranja', bg: 'bg-orange-500', ring: 'ring-orange-500' },
  { value: 'gray',   label: 'Cinza',   bg: 'bg-slate-600',  ring: 'ring-slate-600' },
]

export function CorSeletor({ corAtual }: { corAtual: CorPrimaria }) {
  const [corLocal, setCorLocal] = useState<CorPrimaria>(corAtual)
  const [isPending, startTransition] = useTransition()

  const handleChange = (cor: CorPrimaria) => {
    setCorLocal(cor)

    // Apply immediately — don't wait for the server round-trip
    const root = document.documentElement
    if (cor === 'blue') root.removeAttribute('data-primary')
    else root.setAttribute('data-primary', cor)

    // Persist in background
    startTransition(() => { salvarCorPrimaria(cor) })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Cor Principal</h2>
          <p className="text-xs text-gray-500 mt-0.5">Aplicada em botões, links, badges e sidebar. Por empresa.</p>
        </div>
        {isPending && <Loader2 size={14} className="animate-spin text-gray-400" />}
      </div>

      <div className="flex flex-wrap gap-3">
        {CORES.map(({ value, label, bg, ring }) => {
          const active = corLocal === value
          return (
            <button
              key={value}
              disabled={isPending}
              onClick={() => handleChange(value)}
              title={label}
              className={`relative h-9 w-9 rounded-full transition-all disabled:opacity-50 ${bg} ${
                active ? `ring-2 ring-offset-2 ${ring}` : 'opacity-70 hover:opacity-100'
              }`}
            >
              {active && <Check size={14} className="absolute inset-0 m-auto text-white" strokeWidth={3} />}
            </button>
          )
        })}
      </div>

      <p className="text-xs text-gray-400">
        Apenas administradores podem alterar a cor da empresa.
      </p>
    </div>
  )
}
