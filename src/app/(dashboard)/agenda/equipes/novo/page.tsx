import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { EquipeForm } from '@/features/agenda/components/EquipeForm'
import { criarEquipe } from '@/features/agenda/actions'

export default function NovaEquipePage() {
  return (
    <div className="p-8 max-w-lg space-y-6">
      <div>
        <Link
          href="/agenda/equipes"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para equipes
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Nova equipe</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <EquipeForm action={criarEquipe} submitLabel="Criar equipe" />
      </div>
    </div>
  )
}
