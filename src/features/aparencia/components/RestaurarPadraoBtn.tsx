'use client'

import { useTransition } from 'react'
import { RotateCcw, Loader2 } from 'lucide-react'
import { restaurarPadrao } from '../actions/aparencia.actions'

export function RestaurarPadraoBtn() {
  const [isPending, startTransition] = useTransition()

  const handleClick = () => {
    if (!confirm('Restaurar configurações padrão de aparência?')) return
    startTransition(async () => {
      await restaurarPadrao()
      // Reset client-side immediately
      document.documentElement.classList.remove('dark')
      document.documentElement.removeAttribute('data-primary')
    })
  }

  return (
    <button
      disabled={isPending}
      onClick={handleClick}
      className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
    >
      {isPending ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
      Restaurar padrão
    </button>
  )
}
