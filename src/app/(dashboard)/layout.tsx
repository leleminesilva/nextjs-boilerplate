import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { UserProvider } from '@/features/auth'
import { Sidebar } from '@/components/layout/Sidebar'
import { getQuantidadePendencias } from '@/features/pendencias'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profileResult, pendenciasCount] = await Promise.all([
    supabase.from('usuarios').select('*').eq('id', user.id).single(),
    getQuantidadePendencias(),
  ])

  const profile = profileResult.data
  if (!profile || !profile.ativo) redirect('/login')

  return (
    <UserProvider profile={profile}>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar pendenciasCount={pendenciasCount} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </UserProvider>
  )
}
