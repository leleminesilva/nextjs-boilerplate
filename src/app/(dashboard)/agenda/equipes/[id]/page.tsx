import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getEquipe, getEquipeMembros, getUsuariosParaEquipe } from '@/features/agenda/services/agenda.service'
import { EquipeForm } from '@/features/agenda/components/EquipeForm'
import { EquipeMembrosSection } from '@/features/agenda/components/EquipeMembrosSection'
import { atualizarEquipe } from '@/features/agenda/actions'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EquipeDetalhePage({ params }: Props) {
  const { id } = await params

  const [equipe, membros, usuarios] = await Promise.all([
    getEquipe(id),
    getEquipeMembros(id),
    getUsuariosParaEquipe(),
  ])

  if (!equipe) notFound()

  const atualizarComId = atualizarEquipe.bind(null, id)

  return (
    <div className="p-8 max-w-lg space-y-6">
      <div>
        <Link
          href="/agenda/equipes"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para equipes
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{equipe.nome}</h1>
        <p className="text-sm text-gray-600 mt-1">
          {equipe.ativo ? 'Equipe ativa' : 'Equipe inativa'}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Dados da equipe</h2>
        <EquipeForm
          action={atualizarComId}
          defaultValues={{ nome: equipe.nome, ativo: equipe.ativo }}
          showAtivo
          submitLabel="Salvar alterações"
        />
      </div>

      <EquipeMembrosSection
        equipeId={id}
        membros={membros}
        usuariosDisponiveis={usuarios as { id: string; nome: string; cargo: string }[]}
      />
    </div>
  )
}
