import { Suspense } from 'react'
import { getCompromissos } from '@/features/agenda/services/agenda.service'
import type { AgendaView } from '@/features/agenda/services/agenda.service'
import { CompromissoList } from '@/features/agenda/components/CompromissoList'
import type { CompromissoComCliente } from '@/features/agenda/types'

interface Props {
  searchParams: Promise<{ view?: string; status?: string; search?: string; page?: string }>
}

const VALID_VIEWS: AgendaView[] = ['hoje', 'amanha', 'futuros']

export default async function AgendaPage({ searchParams }: Props) {
  const { view: vRaw = 'hoje', status = '', search = '', page: pRaw = '1' } = await searchParams
  const view     = (VALID_VIEWS.includes(vRaw as AgendaView) ? vRaw : 'hoje') as AgendaView
  const page     = Math.max(1, parseInt(pRaw, 10) || 1)
  const pageSize = 20

  const { data, count, error } = await getCompromissos({ view, status, search, page, pageSize })

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-600">Erro ao carregar agenda: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie seus compromissos e visitas.</p>
      </div>
      <Suspense>
        <CompromissoList
          compromissos={(data ?? []) as unknown as CompromissoComCliente[]}
          total={count ?? 0}
          page={page}
          pageSize={pageSize}
          search={search}
          statusFilter={status}
          view={view}
        />
      </Suspense>
    </div>
  )
}
