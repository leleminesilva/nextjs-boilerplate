import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { UserProvider } from '@/features/auth'
import { Sidebar } from '@/components/layout/Sidebar'
import { ThemeProvider } from '@/components/ThemeProvider'
import { getQuantidadePendencias } from '@/features/pendencias'
import { temPermissao } from '@/features/permissoes/config'
import type { TemaValue, CorPrimaria } from '@/features/aparencia/types'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profileResult, pendenciasCount, configResult, empresaResult] = await Promise.all([
    supabase.from('usuarios').select('*').eq('id', user.id).single(),
    getQuantidadePendencias(),
    supabase.from('empresa_configuracoes').select('cor_primaria, favicon_url').single(),
    supabase.from('empresas').select('logo_url').single(),
  ])

  const profile = profileResult.data
  if (!profile || !profile.ativo) redirect('/login')

  // Cargo-level permission gate
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? '/'
  if (!temPermissao(profile.cargo, pathname)) {
    redirect('/acesso-negado')
  }

  const tema       = (profile.tema        ?? 'system') as TemaValue
  const corPrimaria = (configResult.data?.cor_primaria ?? 'blue') as CorPrimaria
  const faviconUrl  = configResult.data?.favicon_url   ?? null
  const logoUrl     = empresaResult.data?.logo_url      ?? null

  return (
    <UserProvider profile={profile}>
      <ThemeProvider tema={tema} corPrimaria={corPrimaria} faviconUrl={faviconUrl}>
        <div className="flex min-h-screen bg-gray-50">
          <Sidebar pendenciasCount={pendenciasCount} logoUrl={logoUrl} />
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </ThemeProvider>
    </UserProvider>
  )
}
