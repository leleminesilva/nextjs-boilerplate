import Link from 'next/link'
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
import { CONFIG_SUB_ITEMS } from '@/features/configuracoes/types'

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

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-600 mt-1">
          Gerencie as preferências e configurações do sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CONFIG_SUB_ITEMS.map((item) => {
          const Icon = ICONS[item.icon as keyof typeof ICONS]
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 shrink-0">
                <Icon size={20} className="text-blue-600" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
