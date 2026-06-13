'use client'

import dynamic from 'next/dynamic'
import type { ColaboradorStatus } from '../services/dashboard.service'

type ColabPoint = Pick<
  ColaboradorStatus,
  'id' | 'nome' | 'cargo' | 'status' | 'latitude' | 'longitude' | 'localUltimoRegistro' | 'ultimoRegistroEm'
>

const MapaLeaflet = dynamic(() => import('./MapaLeaflet'), {
  ssr: false,
  loading: () => (
    <div className="h-80 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center">
      <p className="text-sm text-gray-400">Carregando mapa…</p>
    </div>
  ),
})

export function DashboardMapa({ colaboradores }: { colaboradores: ColabPoint[] }) {
  return <MapaLeaflet colaboradores={colaboradores} />
}
