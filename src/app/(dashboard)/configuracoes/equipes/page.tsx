import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getEquipes, getUsuariosParaSelect } from '@/features/equipes/services/equipes.service'
import { EquipeTable } from '@/features/equipes/components/EquipeTable'
import type { CargoEnum } from '@/types/supabase'

interface Props {
  searchParams: Promise<{ search?: string; ativo?: string }>
}

export default async function EquipesConfigPage({ searchParams }: Props) {
  const { search, ativo } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  const cargo = (perfil?.cargo ?? 'operacional') as CargoEnum

  const [equipes, usuarios] = await Promise.all([
    getEquipes({ search, ativo }),
    getUsuariosParaSelect(),
  ])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Equipes</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie as equipes de instalação, montagem e produção.
        </p>
      </div>

      <EquipeTable equipes={equipes} usuarios={usuarios} cargo={cargo} />
    </div>
  )
}
