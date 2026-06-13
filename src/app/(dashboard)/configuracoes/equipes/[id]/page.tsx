import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getEquipe, getMembros, getUsuariosParaSelect } from '@/features/equipes/services/equipes.service'
import { atualizarEquipe } from '@/features/equipes/actions/equipes.actions'
import { EquipeEditForm } from '@/features/equipes/components/EquipeEditForm'
import { EquipeMembrosManager } from '@/features/equipes/components/EquipeMembrosManager'
import type { CargoEnum } from '@/types/supabase'
import type { ActionResult } from '@/features/equipes/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EquipeDetalhePage({ params }: Props) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  const cargo = (perfil?.cargo ?? 'operacional') as CargoEnum
  const canEdit = cargo === 'administrador' || cargo === 'gerente'

  if (!canEdit) redirect('/configuracoes/equipes')

  const [equipe, membros, usuarios] = await Promise.all([
    getEquipe(id),
    getMembros(id),
    getUsuariosParaSelect(),
  ])

  if (!equipe) notFound()

  const atualizarComId = atualizarEquipe.bind(null, id) as (
    prev: ActionResult,
    formData: FormData
  ) => Promise<ActionResult>

  return (
    <div className="p-6 max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/configuracoes/equipes"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Equipes
        </Link>
        <h1 className="text-xl font-semibold text-gray-900">{equipe.nome}</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {equipe.ativo ? 'Equipe ativa' : 'Equipe inativa'}
        </p>
      </div>

      {/* Dados da equipe */}
      <EquipeEditForm
        equipe={equipe}
        usuarios={usuarios}
        action={atualizarComId}
      />

      {/* Membros */}
      <EquipeMembrosManager
        equipeId={id}
        membros={membros}
        usuarios={usuarios}
        cargo={cargo}
      />
    </div>
  )
}
