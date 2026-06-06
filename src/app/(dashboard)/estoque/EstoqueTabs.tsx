'use client'

import { useRouter, usePathname } from 'next/navigation'
import type { EstoqueTab } from '@/features/estoque/types'

const TABS: { value: EstoqueTab; label: string }[] = [
  { value: 'dashboard',     label: 'Dashboard' },
  { value: 'produtos',      label: 'Produtos' },
  { value: 'movimentacoes', label: 'Movimentações' },
]

export default function EstoqueTabs({ activeTab }: { activeTab: EstoqueTab }) {
  const router   = useRouter()
  const pathname = usePathname()

  return (
    <div className="flex items-center gap-1 border-b border-gray-200">
      {TABS.map((t) => (
        <button key={t.value}
          onClick={() => router.replace(`${pathname}?tab=${t.value}`)}
          className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeTab === t.value
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}>
          {t.label}
        </button>
      ))}
    </div>
  )
}
