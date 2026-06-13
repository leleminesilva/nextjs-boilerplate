import Link from 'next/link'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export default async function PontoLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return children

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  const isAdmin = perfil?.cargo === 'administrador' || perfil?.cargo === 'gestor'

  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? ''

  const tabs = [
    { label: 'Meu Ponto', href: '/ponto/meu' },
    { label: 'Histórico', href: '/ponto/historico' },
    ...(isAdmin ? [
      { label: 'Dashboard RH', href: '/ponto/dashboard' },
      { label: 'Equipe', href: '/ponto/equipe' },
      { label: 'Relatórios', href: '/ponto/relatorios' },
    ] : []),
  ]

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Controle de Ponto</h1>
        <p className="text-sm text-gray-500 mt-1">Registro de presença e acompanhamento de jornada.</p>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/')
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>

      {children}
    </div>
  )
}
