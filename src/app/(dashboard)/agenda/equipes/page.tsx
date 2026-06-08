import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getEquipes } from '@/features/agenda/services/agenda.service'
import { EquipeList } from '@/features/agenda/components/EquipeList'

export default async function EquipesPage() {
  const equipes = await getEquipes()

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipes</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie as equipes de instalação.</p>
        </div>
        <Link
          href="/agenda/equipes/novo"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          Nova equipe
        </Link>
      </div>

      <EquipeList equipes={equipes as Parameters<typeof EquipeList>[0]['equipes']} />
    </div>
  )
}
