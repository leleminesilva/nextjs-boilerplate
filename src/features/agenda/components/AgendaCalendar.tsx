'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { EventoOS } from './EventoOS'
import type { AgendaInstalacao } from '../types'

type View = 'dia' | 'semana' | 'mes'

interface Props {
  instalacoes: AgendaInstalacao[]
  dataAtual: string   // ISO "YYYY-MM-DD"
  view: View
}

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MESES_NOME = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
]

function parseData(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function addDias(iso: string, n: number): string {
  const d = parseData(iso)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

function primeiroDiaDaSemana(iso: string): string {
  const d = parseData(iso)
  const dow = d.getDay()
  d.setDate(d.getDate() - dow)
  return toISO(d)
}

function hoje(): string {
  return toISO(new Date())
}

export function AgendaCalendar({ instalacoes, dataAtual, view }: Props) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const navigate = useCallback((newData: string, newView?: View) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('data', newData)
    if (newView) params.set('view', newView)
    router.replace(`${pathname}?${params.toString()}`)
  }, [router, pathname, searchParams])

  const setView = (v: View) => navigate(dataAtual, v)

  // Navegação por view
  const prev = () => {
    if (view === 'dia')    navigate(addDias(dataAtual, -1))
    if (view === 'semana') navigate(addDias(primeiroDiaDaSemana(dataAtual), -7))
    if (view === 'mes') {
      const d = parseData(dataAtual)
      d.setDate(1)
      d.setMonth(d.getMonth() - 1)
      navigate(toISO(d))
    }
  }

  const next = () => {
    if (view === 'dia')    navigate(addDias(dataAtual, 1))
    if (view === 'semana') navigate(addDias(primeiroDiaDaSemana(dataAtual), 7))
    if (view === 'mes') {
      const d = parseData(dataAtual)
      d.setDate(1)
      d.setMonth(d.getMonth() + 1)
      navigate(toISO(d))
    }
  }

  const goHoje = () => navigate(hoje())

  // Título do header
  const headerTitle = (() => {
    const d = parseData(dataAtual)
    if (view === 'dia') {
      return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    }
    if (view === 'semana') {
      const ini = parseData(primeiroDiaDaSemana(dataAtual))
      const fim = new Date(ini); fim.setDate(ini.getDate() + 6)
      return `${ini.getDate()} – ${fim.getDate()} de ${MESES_NOME[fim.getMonth()]} ${fim.getFullYear()}`
    }
    return `${MESES_NOME[d.getMonth()]} ${d.getFullYear()}`
  })()

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <button
            onClick={prev}
            className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={goHoje}
            className="px-3 py-1 text-xs font-medium rounded border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Hoje
          </button>
          <button
            onClick={next}
            className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
          <span className="text-sm font-semibold text-gray-900 capitalize ml-1">{headerTitle}</span>
        </div>
        <div className="flex rounded-lg overflow-hidden border border-gray-300">
          {(['dia', 'semana', 'mes'] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                view === v
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {v === 'dia' ? 'Dia' : v === 'semana' ? 'Semana' : 'Mês'}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {view === 'dia'    && <DiaView    data={dataAtual} instalacoes={instalacoes} />}
      {view === 'semana' && <SemanaView data={dataAtual} instalacoes={instalacoes} navigate={navigate} />}
      {view === 'mes'    && <MesView    data={dataAtual} instalacoes={instalacoes} navigate={navigate} />}
    </div>
  )
}

// ── Visualização Dia ──────────────────────────────────────────

function DiaView({ data, instalacoes }: { data: string; instalacoes: AgendaInstalacao[] }) {
  const doDia = instalacoes.filter((i) => i.data === data)

  if (doDia.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-gray-600">Nenhuma instalação para este dia.</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      {doDia.map((i) => (
        <EventoOS key={i.osId} instalacao={i} />
      ))}
    </div>
  )
}

// ── Visualização Semana ───────────────────────────────────────

function SemanaView({
  data,
  instalacoes,
  navigate,
}: {
  data: string
  instalacoes: AgendaInstalacao[]
  navigate: (d: string) => void
}) {
  const inicio = primeiroDiaDaSemana(data)
  const dias: string[] = []
  for (let i = 0; i < 7; i++) dias.push(addDias(inicio, i))

  const hj = hoje()

  return (
    <div className="grid grid-cols-7 divide-x divide-gray-200 min-h-48">
      {dias.map((diaISO) => {
        const d    = parseData(diaISO)
        const doDia = instalacoes.filter((i) => i.data === diaISO)
        const isHj  = diaISO === hj

        return (
          <div key={diaISO} className="min-h-28">
            <button
              onClick={() => navigate(diaISO)}
              className={`w-full text-center py-2 px-1 text-xs font-medium border-b border-gray-200 hover:bg-gray-50 transition-colors ${
                isHj ? 'bg-blue-50 text-blue-700' : 'text-gray-600'
              }`}
            >
              <span className="block">{DIAS_SEMANA[d.getDay()]}</span>
              <span className={`block text-base font-bold ${isHj ? 'text-blue-700' : 'text-gray-900'}`}>
                {d.getDate()}
              </span>
            </button>
            <div className="p-1 space-y-1">
              {doDia.map((i) => (
                <EventoOS key={i.osId} instalacao={i} compact />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Visualização Mês ──────────────────────────────────────────

function MesView({
  data,
  instalacoes,
  navigate,
}: {
  data: string
  instalacoes: AgendaInstalacao[]
  navigate: (d: string, v?: View) => void
}) {
  const d       = parseData(data)
  const ano     = d.getFullYear()
  const mes     = d.getMonth()
  const hj      = hoje()

  // Primeiro dia do mês e quantas semanas
  const primeiro = new Date(ano, mes, 1)
  const ultimo   = new Date(ano, mes + 1, 0)
  const inicioCal = new Date(primeiro); inicioCal.setDate(1 - primeiro.getDay())

  const celulas: Date[] = []
  const cur = new Date(inicioCal)
  while (cur <= ultimo || celulas.length % 7 !== 0) {
    celulas.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
    if (celulas.length > 42) break
  }

  return (
    <div>
      {/* Cabeçalho dos dias */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {DIAS_SEMANA.map((dia) => (
          <div key={dia} className="text-center text-xs font-medium text-gray-600 py-2">
            {dia}
          </div>
        ))}
      </div>

      {/* Grade */}
      <div className="grid grid-cols-7 divide-x divide-gray-100">
        {celulas.map((cel, idx) => {
          const diaISO  = toISO(cel)
          const doDia   = instalacoes.filter((i) => i.data === diaISO)
          const isHj    = diaISO === hj
          const isNoMes = cel.getMonth() === mes
          const temAtr  = doDia.some((i) => i.atrasada)

          return (
            <div
              key={idx}
              className={`min-h-16 border-b border-gray-100 ${!isNoMes ? 'bg-gray-50' : ''}`}
            >
              <button
                onClick={() => navigate(diaISO, 'dia')}
                className={`w-full text-left p-1 hover:bg-gray-50 transition-colors ${
                  isHj ? 'bg-blue-50' : ''
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                    isHj
                      ? 'bg-blue-600 text-white'
                      : isNoMes
                      ? 'text-gray-900'
                      : 'text-gray-500'
                  }`}
                >
                  {cel.getDate()}
                </span>
                {doDia.length > 0 && (
                  <div className="mt-0.5 space-y-0.5">
                    <span
                      className={`block text-xs px-1 rounded font-medium ${
                        temAtr ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {doDia.length} instalação{doDia.length !== 1 ? 'ões' : ''}
                      {temAtr ? ' ⚠' : ''}
                    </span>
                  </div>
                )}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
