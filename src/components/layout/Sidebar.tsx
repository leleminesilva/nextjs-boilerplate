'use client'

import Link from 'next/link'
import Image from 'next/image'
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
  Building2,
  ShieldCheck,
  Palette,
  UsersRound,
  Hash,
  ScrollText,
  ChevronDown,
  Timer,
  CalendarClock,
} from 'lucide-react'
import { useProfile, signOut } from '@/features/auth'
import { NAV_ITEMS } from './nav-items'
import { CONFIG_SUB_ITEMS } from '@/features/configuracoes/types'
import { CARGO_LABEL } from '@/features/permissoes/config'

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
  Building2,
  ShieldCheck,
  Palette,
  UsersRound,
  Hash,
  ScrollText,
  Timer,
  CalendarClock,
} as const

export function Sidebar({
  pendenciasCount = 0,
  logoUrl,
}: {
  pendenciasCount?: number
  logoUrl?: string | null
}) {
  const pathname = usePathname()
  const router = useRouter()
  const profile = useProfile()

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.cargos.includes(profile.cargo)
  )

  const isConfigActive = pathname.startsWith('/configuracoes')

  async function handleSignOut() {
    await signOut()
    router.refresh()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-white border-r border-gray-200">
      {/* Header / Logo */}
      <div className="px-4 py-4 border-b border-gray-200 flex items-center gap-3">
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt="Logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded object-contain shrink-0"
            unoptimized
          />
        ) : (
          <div className="h-8 w-8 rounded bg-blue-600 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white">D</span>
          </div>
        )}
        <span className="text-base font-bold text-gray-900 truncate">CRM Demarch</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = ICONS[item.icon as keyof typeof ICONS]

          if (item.href === '/configuracoes') {
            return (
              <div key={item.href}>
                <Link
                  href="/configuracoes"
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isConfigActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} strokeWidth={1.75} />
                  {item.label}
                  <ChevronDown
                    size={14}
                    strokeWidth={2}
                    className={`ml-auto transition-transform ${isConfigActive ? 'rotate-180' : ''}`}
                  />
                </Link>

                {isConfigActive && (
                  <div className="mt-1 ml-4 space-y-0.5 border-l border-gray-200 pl-3">
                    {CONFIG_SUB_ITEMS.map((sub) => {
                      const SubIcon = ICONS[sub.icon as keyof typeof ICONS]
                      const isSubActive = pathname === sub.href
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isSubActive
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                          }`}
                        >
                          {SubIcon && <SubIcon size={13} strokeWidth={1.75} />}
                          {sub.label}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          }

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
          <p className="text-xs text-gray-600">{CARGO_LABEL[profile.cargo]}</p>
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
