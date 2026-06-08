'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  CircleDollarSign,
  Package,
  Settings,
  LogOut,
  ClipboardList,
  Bell,
  Factory,
} from 'lucide-react'
import { useProfile, signOut } from '@/features/auth'
import { NAV_ITEMS } from './nav-items'
import type { CargoEnum } from '@/types/supabase'

const ICONS = {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  CircleDollarSign,
  Package,
  Settings,
  ClipboardList,
  Bell,
  Factory,
} as const

const CARGO_LABEL: Record<CargoEnum, string> = {
  administrador: 'Administrador',
  gestor: 'Gestor',
  vendedor: 'Vendedor',
  montador: 'Montador',
  estoquista: 'Estoquista',
  financeiro: 'Financeiro',
}

export function Sidebar({ pendenciasCount = 0 }: { pendenciasCount?: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const profile = useProfile()

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.cargos.includes(profile.cargo)
  )

  async function handleSignOut() {
    await signOut()
    router.refresh()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-200">
        <span className="text-lg font-bold text-gray-900">CRM Demarch</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = ICONS[item.icon as keyof typeof ICONS]
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon size={18} strokeWidth={1.75} />
              {item.label}
              {item.href === '/pendencias' && pendenciasCount > 0 && (
                <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white leading-none">
                  {pendenciasCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-200 space-y-1">
        <div className="px-3 py-2">
          <p className="text-sm font-medium text-gray-900 truncate">{profile.nome}</p>
          <p className="text-xs text-gray-500">{CARGO_LABEL[profile.cargo]}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <LogOut size={18} strokeWidth={1.75} />
          Sair
        </button>
      </div>
    </aside>
  )
}
