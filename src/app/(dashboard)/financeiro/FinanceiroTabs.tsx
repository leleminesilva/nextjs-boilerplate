'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import type { FinanceiroTab } from '@/features/financeiro/types'

const TABS: { value: FinanceiroTab; label: string }[] = [
  { value: 'receber', label: 'A Receber' },
  { value: 'pagar',   label: 'A Pagar' },
  { value: 'fluxo',   label: 'Fluxo de Caixa' },
]

export default function FinanceiroTabs({ activeTab }: { activeTab: FinanceiroTab }) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  function switchTab(tab: FinanceiroTab) {
    const params = new URLSearchParams()
    params.set('tab', tab)
    router.replace(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-1 border-b border-gray-200">
      {TABS.map((t) => (
        <button
          key={t.value}
          onClick={() => switchTab(t.value)}
          className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeTab === t.value
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
