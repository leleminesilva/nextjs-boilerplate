import type { CargoEnum } from '@/types/supabase'
import { CARGO_LABEL } from '@/features/permissoes/config'

const CARGO_COLORS: Record<CargoEnum, string> = {
  administrador: 'bg-purple-100 text-purple-700',
  gestor:        'bg-blue-100 text-blue-700',
  gerente:       'bg-blue-100 text-blue-700',
  vendedor:      'bg-green-100 text-green-700',
  montador:      'bg-orange-100 text-orange-700',
  operacional:   'bg-orange-100 text-orange-700',
  estoquista:    'bg-yellow-100 text-yellow-700',
  financeiro:    'bg-teal-100 text-teal-700',
}

export function CargoBadge({ cargo }: { cargo: CargoEnum }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${CARGO_COLORS[cargo]}`}>
      {CARGO_LABEL[cargo]}
    </span>
  )
}
