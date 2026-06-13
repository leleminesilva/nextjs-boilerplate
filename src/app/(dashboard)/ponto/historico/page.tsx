import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getPontosRelatorio } from '@/features/ponto/services/ponto.service'
import { getJornada } from '@/features/ponto/services/jornada.service'
import {
  getDiasNoPeriodo, gerarEspelho, gerarResumo,
  fmtDataAbrev, fmtDiaSemana, fmtHoraISO, fmtMin, fmtMinSaldo,
  STATUS_OC_LABEL, STATUS_OC_COLOR,
} from '@/features/ponto/utils/relatorio.utils'
import type { JornadaDia, PontoRow } from '@/features/ponto/types'
import { Calendar, Clock, TrendingUp, TrendingDown, Wallet, AlertCircle } from 'lucide-react'

// ── Helpers de data ───────────────────────────────────────────────────────────

function hoje(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function inicioDaSemana(): string {
  const d = new Date(); d.setDate(d.getDate() - d.getDay())
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function inicioDoMes(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}
function inicioDoTrimestre(): string {
  const d = new Date()
  const mes = d.getMonth()
  const inicioTrim = Math.floor(mes / 3) * 3
  return `${d.getFullYear()}-${String(inicioTrim + 1).padStart(2, '0')}-01`
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  searchParams: Promise<{ periodo?: string; de?: string; ate?: string }>
}

// ── Página ────────────────────────────────────────────────────────────────────

export default async function HistoricoPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params  = await searchParams
  const periodo = params.periodo ?? 'mes'

  let de  = params.de  ?? inicioDoMes()
  let ate = params.ate ?? hoje()
  if (!params.de) {
    if (periodo === 'semana')   { de = inicioDaSemana();    ate = hoje() }
    if (periodo === 'mes')      { de = inicioDoMes();       ate = hoje() }
    if (periodo === 'trimestre'){ de = inicioDoTrimestre(); ate = hoje() }
  }

  const [pontos, jornada] = await Promise.all([
    getPontosRelatorio({ de, ate, usuario_id: user.id }),
    getJornada(),
  ])

  const jornadaMap = new Map<number, JornadaDia>()
  for (const j of jornada) jornadaMap.set(j.dia_semana, j)

  const pontosPorData = new Map<string, PontoRow>()
  for (const p of pontos) pontosPorData.set(p.data, p)

  const dias   = getDiasNoPeriodo(de, ate)
  const linhas = gerarEspelho(dias, pontosPorData, jornadaMap)
  const resumo = gerarResumo(linhas, 0)

  const periodos = [
    { label: 'Esta semana', value: 'semana' },
    { label: 'Este mês',    value: 'mes'    },
    { label: 'Trimestre',   value: 'trimestre' },
  ]

  return (
    <div className="space-y-5">

      {/* Seletor de período */}
      <div className="flex items-center gap-2 flex-wrap">
        {periodos.map((p) => (
          <a
            key={p.value}
            href={`?periodo=${p.value}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              periodo === p.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {p.label}
          </a>
        ))}
        <span className="text-xs text-gray-400 ml-2">
          {de.split('-').reverse().join('/')} até {ate.split('-').reverse().join('/')}
        </span>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <ResumoCard
          icon={<Calendar size={16} className="text-blue-500" />}
          label="Dias trabalhados"
          value={`${resumo.diasTrabalhados} / ${resumo.diasUteis}`}
          sub={resumo.diasFalta > 0 ? `${resumo.diasFalta} falta${resumo.diasFalta > 1 ? 's' : ''}` : 'Sem faltas'}
          subColor={resumo.diasFalta > 0 ? 'text-red-500' : 'text-green-600'}
        />
        <ResumoCard
          icon={<Clock size={16} className="text-violet-500" />}
          label="Horas trabalhadas"
          value={fmtMin(resumo.horasTrabalhadasMin)}
          sub={`Previsto: ${fmtMin(resumo.horasPrevistasMin)}`}
          subColor="text-gray-400"
        />
        <ResumoCard
          icon={<Wallet size={16} className={resumo.bancoMin >= 0 ? 'text-emerald-500' : 'text-red-500'} />}
          label="Banco de horas"
          value={fmtMinSaldo(resumo.bancoMin)}
          sub={resumo.bancoMin >= 0 ? 'Saldo positivo' : 'Saldo negativo'}
          subColor={resumo.bancoMin >= 0 ? 'text-emerald-600' : 'text-red-500'}
        />
        <ResumoCard
          icon={<AlertCircle size={16} className="text-amber-500" />}
          label="Atrasos"
          value={resumo.numAtrasos > 0 ? `${resumo.numAtrasos} dia${resumo.numAtrasos > 1 ? 's' : ''}` : '—'}
          sub={resumo.numAtrasos > 0 ? fmtMin(resumo.totalAtrasoMin) + ' total' : 'Nenhum atraso'}
          subColor={resumo.numAtrasos > 0 ? 'text-amber-600' : 'text-green-600'}
        />
      </div>

      {/* Saldo extras/déficit */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <TrendingUp size={18} className="text-emerald-600 shrink-0" />
          <div>
            <p className="text-xs text-emerald-700">Horas extras</p>
            <p className="text-sm font-semibold text-emerald-800 font-mono">{fmtMin(resumo.extrasMin)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <TrendingDown size={18} className="text-red-600 shrink-0" />
          <div>
            <p className="text-xs text-red-700">Déficit</p>
            <p className="text-sm font-semibold text-red-800 font-mono">{fmtMin(resumo.deficitMin)}</p>
          </div>
        </div>
      </div>

      {/* Tabela do espelho */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Espelho de Ponto</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
                <th className="text-left px-4 py-2.5 font-medium">Data</th>
                <th className="text-center px-3 py-2.5 font-medium">Entrada</th>
                <th className="text-center px-3 py-2.5 font-medium">Almoço</th>
                <th className="text-center px-3 py-2.5 font-medium">Retorno</th>
                <th className="text-center px-3 py-2.5 font-medium">Saída</th>
                <th className="text-center px-3 py-2.5 font-medium">Trabalhado</th>
                <th className="text-center px-3 py-2.5 font-medium">Saldo</th>
                <th className="text-center px-3 py-2.5 font-medium">Ocorrência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[...linhas].reverse().map((linha) => {
                const isFds  = linha.fimDeSemana
                const falta  = linha.diaUtil && !linha.presente
                return (
                  <tr
                    key={linha.data}
                    className={`transition-colors ${
                      isFds   ? 'bg-gray-50/60 opacity-60'
                      : falta ? 'bg-red-50/60'
                      :         'hover:bg-gray-50/50'
                    }`}
                  >
                    <td className="px-4 py-2.5">
                      <span className="text-xs font-semibold text-gray-700">{fmtDiaSemana(linha.diaSemana)}</span>
                      <span className="ml-1.5 text-xs text-gray-400">{fmtDataAbrev(linha.data)}</span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs text-gray-700">{fmtHoraISO(linha.entrada)}</td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs text-gray-700">{fmtHoraISO(linha.saidaAlmoco)}</td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs text-gray-700">{fmtHoraISO(linha.retornoAlmoco)}</td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs text-gray-700">{fmtHoraISO(linha.saida)}</td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs text-gray-600">
                      {linha.presente ? fmtMin(linha.horasTrabalhadasMin) : <span className="text-red-400 font-sans">Falta</span>}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {linha.presente && (
                        <span className={`font-mono text-xs font-semibold ${
                          linha.saldoMin > 0 ? 'text-emerald-600'
                          : linha.saldoMin < 0 ? 'text-red-600'
                          : 'text-gray-400'
                        }`}>
                          {fmtMinSaldo(linha.saldoMin)}
                        </span>
                      )}
                    </td>
                    <td className={`px-3 py-2.5 text-center text-xs font-medium ${STATUS_OC_COLOR[linha.statusOcorrencia]}`}>
                      {STATUS_OC_LABEL[linha.statusOcorrencia]}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Sub-componente ────────────────────────────────────────────────────────────

function ResumoCard({
  icon, label, value, sub, subColor,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  subColor: string
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2 mb-1.5">
        {icon}
        <p className="text-xs text-gray-500">{label}</p>
      </div>
      <p className="text-lg font-semibold text-gray-900 font-mono">{value}</p>
      <p className={`text-xs mt-0.5 ${subColor}`}>{sub}</p>
    </div>
  )
}
