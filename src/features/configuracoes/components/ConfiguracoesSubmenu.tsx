'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Building2,
  Users,
  ShieldCheck,
  Palette,
  UsersRound,
  Hash,
  Bell,
  ScrollText,
  CalendarClock,
} from 'lucide-react'
import { CONFIG_SUB_ITEMS } from '../types'

const ICONS = {
  Building2,
  Users,
  ShieldCheck,
  Palette,
  UsersRound,
  Hash,
  Bell,
  ScrollText,
  CalendarClock,
} as const

export function ConfiguracoesSubmenu() {
  const pathname = usePathname()

  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white py-6">
      <p className="px-4 mb-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
        Configurações
      </p>
      <nav className="space-y-0.5 px-2">
        {CONFIG_SUB_ITEMS.map((item) => {
          const Icon = ICONS[item.icon as keyof typeof ICONS]
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon size={16} strokeWidth={1.75} />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
