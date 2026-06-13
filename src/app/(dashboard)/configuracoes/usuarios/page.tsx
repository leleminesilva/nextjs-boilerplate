import { getUsuarios } from '@/features/usuarios/services/usuarios.service'
import { UsuarioTable } from '@/features/usuarios/components/UsuarioTable'
import { createClient } from '@/lib/supabase/server'
import type { CargoEnum } from '@/types/supabase'

interface PageProps {
  searchParams: Promise<{ search?: string; cargo?: string; status?: string }>
}

export default async function UsuariosPage({ searchParams }: PageProps) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user!.id)
    .single()

  const isAdmin = perfil?.cargo === 'administrador'

  const ativoFilter =
    params.status === 'ativo' ? true
    : params.status === 'inativo' ? false
    : undefined

  const { data: usuarios, error } = await getUsuarios({
    search: params.search,
    cargo: (params.cargo as CargoEnum) || undefined,
    ativo: ativoFilter,
  })

  if (error) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600">Erro ao carregar usuários: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Usuários</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie os usuários da empresa, cargos e acessos.
        </p>
      </div>

      <UsuarioTable
        usuarios={usuarios ?? []}
        isAdmin={isAdmin}
      />
    </div>
  )
}
