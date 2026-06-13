import { Suspense } from 'react'
import Link from 'next/link'
import { Users } from 'lucide-react'
import { getCompromissos } from '@/features/agenda/services/agenda.service'
import { getInstalacoesDia, getInstalacoesSemana, getInstalacoesDoMes } from '@/features/agenda/services/agenda.service'
import type { AgendaView } from '@/features/agenda/services/agenda.service'
import { CompromissoList } from '@/features/agenda/components/CompromissoList'
import { AgendaCalendar } from '@/features/agenda/components/AgendaCalendar'
import type { CompromissoComCliente, AgendaInstalacao } from '@/features/agenda/types'

type CalView = 'dia' | 'semana' | 'mes'

interface Props {
  searchParams: Promise<{
    tab?: string
    view?: string
    data?: string
    status?: string
    search?: string
    page?: string
  }>
}

const VALID_VIEWS: AgendaView[] = ['hoje', 'amanha', 'futuros']
const VALID_CAL_VIEWS: CalView[] = ['dia', 'semana', 'mes']

function hoje(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function primeiroDiaDaSemana(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() - dt.getDay())
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

function addDias(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + n)
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

export default async function AgendaPage({ searchParams }: Props) {
  const sp = await searchParams
  const tab     = sp.tab === 'compromissos' ? 'compromissos' : 'instalacoes'
  const calView = (VALID_CAL_VIEWS.includes(sp.view as CalView) ? sp.view : 'semana') as CalView
  const dataAtual = sp.data ?? hoje()

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
          <p className="text-sm text-gray-600 mt-1">Compromissos e instalações operacionais.</p>
        </div>
        <Link
          href="/agenda/equipes"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Users size={16} />
          Equipes
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'instalacoes',  label: 'Instalações' },
          { key: 'compromissos', label: 'Compromissos' },
        ].map(({ key, label }) => {
          const params = new URLSearchParams()
          params.set('tab', key)
          if (key === 'instalacoes') {
            params.set('view', calView)
            params.set('data', dataAtual)
          }
          return (
            <Link
              key={key}
              href={`/agenda?${params.toString()}`}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === key
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              {label}
            </Link>
          )
        })}
      </div>

      {tab === 'instalacoes' && (
        <Suspense>
          <InstalacoesView calView={calView} dataAtual={dataAtual} />
        </Suspense>
      )}

      {tab === 'compromissos' && (
        <Suspense>
          <CompromissosView searchParams={sp} />
        </Suspense>
      )}
    </div>
  )
}

async function InstalacoesView({ calView, dataAtual }: { calView: CalView; dataAtual: string }) {
  let instalacoes: AgendaInstalacao[] = []

  if (calView === 'dia') {
    instalacoes = await getInstalacoesDia(dataAtual)
  } else if (calView === 'semana') {
    const ini = primeiroDiaDaSemana(dataAtual)
    const fim = addDias(ini, 6)
    instalacoes = await getInstalacoesSemana(ini, fim)
  } else {
    const [y, m] = dataAtual.split('-').map(Number)
    instalacoes = await getInstalacoesDoMes(y, m)
  }

  return (
    <AgendaCalendar
      instalacoes={instalacoes}
      dataAtual={dataAtual}
      view={calView}
    />
  )
}

async function CompromissosView({ searchParams: sp }: { searchParams: Record<string, string | undefined> }) {
  const view     = (VALID_VIEWS.includes(sp.view as AgendaView) ? sp.view : 'hoje') as AgendaView
  const status   = sp.status ?? ''
  const search   = sp.search ?? ''
  const page     = Math.max(1, parseInt(sp.page ?? '1', 10) || 1)
  const pageSize = 20

  const { data, count, error } = await getCompromissos({ view, status, search, page, pageSize })

  if (error) {
    return (
      <p className="text-sm text-red-600">Erro ao carregar compromissos: {error.message}</p>
    )
  }

  return (
    <CompromissoList
      compromissos={(data ?? []) as unknown as CompromissoComCliente[]}
      total={count ?? 0}
      page={page}
      pageSize={pageSize}
      search={search}
      statusFilter={status}
      view={view}
    />
  )
}
