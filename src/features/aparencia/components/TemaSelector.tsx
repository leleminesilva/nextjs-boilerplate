'use client'

import { useState, useTransition } from 'react'
import { Sun, Moon, Monitor, Loader2 } from 'lucide-react'
import { salvarTema } from '../actions/aparencia.actions'
import type { TemaValue } from '../types'

const TEMAS: { value: TemaValue; label: string; desc: string; Icon: React.ElementType }[] = [
  { value: 'light',  label: 'Claro',  desc: 'Interface totalmente clara.',                Icon: Sun },
  { value: 'dark',   label: 'Escuro', desc: 'Interface totalmente escura.',               Icon: Moon },
  { value: 'system', label: 'Sistema',desc: 'Segue a configuração do sistema operacional.',Icon: Monitor },
]

export function TemaSelector({ temaAtual }: { temaAtual: TemaValue }) {
  const [temaLocal, setTemaLocal] = useState<TemaValue>(temaAtual)
  const [isPending, startTransition] = useTransition()

  const handleChange = (tema: TemaValue) => {
    setTemaLocal(tema)

    // Apply immediately — don't wait for the server round-trip
    const root = document.documentElement
    if (tema === 'dark') {
      root.classList.add('dark')
    } else if (tema === 'light') {
      root.classList.remove('dark')
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (isDark) root.classList.add('dark')
      else root.classList.remove('dark')
    }

    // Persist in background
    startTransition(() => { salvarTema(tema) })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Tema</h2>
        {isPending && <Loader2 size={14} className="animate-spin text-gray-400" />}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {TEMAS.map(({ value, label, desc, Icon }) => {
          const active = temaLocal === value
          return (
            <button
              key={value}
              disabled={isPending}
              onClick={() => handleChange(value)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all disabled:opacity-50 ${
                active
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Icon size={22} strokeWidth={1.5} />
              <span className="text-sm font-medium">{label}</span>
              <span className="text-xs text-gray-500 leading-tight">{desc}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
