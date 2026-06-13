import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  getPontosRelatorio,
  getUsuariosDaEmpresa,
  getRegistrosAdicionaisEquipe,
  getPontosEquipeHoje,
} from '@/features/ponto/services/ponto.service'
import { getJornada } from '@/features/ponto/services/jornada.service'
import { getEquipes } from '@/features/equipes/services/equipes.service'
import {
  STATUS_OCORRENCIA_LABEL,
  type JornadaDia, type PontoComUsuario, type StatusOcorrencia,
  calcularSaldo,
} from '@/features/ponto/types'
import { OcorrenciaCard } from '@/features/ponto/components/OcorrenciaCard'
import { GraficosEspelho, GraficosGerencial } from '@/features/ponto/components/GraficosRelatorio'
import {
  getDiasNoPeriodo, gerarEspelho, gerarResumo, gerarResumoEquipe,
  diaSemanaDeData, fmtDataAbrev, fmtDiaSemana, fmtHoraISO,
  fmtMin, fmtMinSaldo, STATUS_OC_LABEL, STATUS_OC_COLOR,
  type EspelhoLinha, type PeriodoResumo, type ResumoPorUsuario,
} from '@/features/ponto/utils/relatorio.utils'
import {
  Download, FileSpreadsheet, CheckCircle2, XCircle,
  Minus, Users, Clock, TrendingUp, Banknote, CalendarDays,
  UserCheck, AlertCircle, Star, ArrowUpRight, ArrowDownRight,
} from 'lucide-react'

// ── searchParams ──────────────────────────────────────────────────────────────

interface Props {
  searchParams: Promise<{
    de?: string; ate?: string; usuario_id?: string
    periodo?: string; view?: string; equipe_id?: string
  }>
}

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
function inicioDoAno(): string {
  const d = new Date()
  return `${d.getFullYear()}-01-01`
}
function periodoLabel(de: string, ate: string): string {
  const [dy, dm] = de.split('-'); const [ay, am] = ate.split('-')
  if (dy === ay && dm === am) {
    const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
                   'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
    return `${meses[Number(dm) - 1]}/${dy}`
  }
  return `${de.split('-').reverse().slice(0,2).join('/')} a ${ate.split('-').reverse().slice(0,2).join('/')}`
}

// ── Página principal ──────────────────────────────────────────────────────────

export default async function RelatoriosPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('usuarios').select('cargo').eq('id', user.id).single()
  if (!perfil || !['administrador', 'gestor'].includes(perfil.cargo)) redirect('/ponto/meu')

  const params    = await searchParams
  const periodo   = params.periodo ?? 'mes'
  const view      = params.view    ?? 'gerencial'
  const equipeId  = params.equipe_id ?? ''

  let de  = params.de  ?? inicioDoMes()
  let ate = params.ate ?? hoje()
  if (!params.de) {
    if (periodo === 'hoje')   { de = hoje();           ate = hoje() }
    if (periodo === 'semana') { de = inicioDaSemana(); ate = hoje() }
    if (periodo === 'mes')    { de = inicioDoMes();    ate = hoje() }
    if (periodo === 'ano')    { de = inicioDoAno();    ate = hoje() }
  }

  const [pontos, usuarios, adicionais, jornada, equipes, pontosHoje] = await Promise.all([
    getPontosRelatorio({ de, ate }),
    getUsuariosDaEmpresa(equipeId || undefined),
    getRegistrosAdicionaisEquipe(de, ate),
    getJornada(),
    getEquipes(),
    getPontosEquipeHoje(),
  ])

  const jornadaMap = new Map<number, JornadaDia>()
  for (const j of jornada) jornadaMap.set(j.dia_semana, j)

  const dias = getDiasNoPeriodo(de, ate)

  // Filtrar pontos pelos usuários visíveis (quando equipe selecionada)
  const usuarioIds = new Set(usuarios.map((u) => u.id))
  const pontosFiltrados = equipeId
    ? (pontos as PontoComUsuario[]).filter((p) => usuarioIds.has(p.usuario_id))
    : (pontos as PontoComUsuario[])

  // Espelho para funcionário selecionado
  const uidSelecionado     = params.usuario_id ?? null
  const usuarioSelecionado = uidSelecionado
    ? usuarios.find((u) => u.id === uidSelecionado) ?? null
    : null

  let espelhoLinhas: EspelhoLinha[]  = []
  let periodoResumo: PeriodoResumo | null = null
  let adicionaisUsuario = 0

  if (uidSelecionado) {
    const pontosPorData = new Map<string, PontoComUsuario>()
    for (const p of pontosFiltrados) {
      if (p.usuario_id === uidSelecionado) pontosPorData.set(p.data, p)
    }
    espelhoLinhas     = gerarEspelho(dias, pontosPorData, jornadaMap)
    adicionaisUsuario = adicionais.filter((a) => a.usuario_id === uidSelecionado).length
    periodoResumo     = gerarResumo(espelhoLinhas, adicionaisUsuario)
  }

  // Resumo por funcionário (gerencial)
  const resumoEquipe = gerarResumoEquipe(usuarios, pontosFiltrados, adicionais, jornadaMap, dias)

  // Ocorrências do funcionário selecionado
  const ocorrenciasFuncionario = uidSelecionado
    ? pontosFiltrados.filter((p) => p.usuario_id === uidSelecionado && p.status_ocorrencia !== 'nenhuma') as PontoComUsuario[]
    : []

  // ── Resumo executivo (estatísticas de hoje) ───────────────────────────────
  const todayISO = hoje()
  const presentesHoje  = pontosHoje.filter((p) => p.entrada).length
  const totalFunc      = usuarios.length
  const ausentesHoje   = Math.max(0, totalFunc - presentesHoje)

  // Horas extras hoje — do período atual se ate === hoje
  let extraHoje = 0
  if (ate >= todayISO) {
    for (const p of pontosHoje) {
      if (!p.entrada || !usuarioIds.has(p.usuario_id)) continue
      const j = jornadaMap.get(new Date().getDay()) ?? null
      const s = calcularSaldo(p as PontoComUsuario, j)
      if (s.horasExtras > 0) extraHoje += Math.round(s.horasExtras * 60)
    }
  }

  const totalBancoMin  = resumoEquipe.reduce((a, r) => a + r.bancoMin, 0)
  const totalAtrasos   = resumoEquipe.reduce((a, r) => a + r.numAtrasos, 0)
  const totalOcorr     = resumoEquipe.reduce((a, r) => a + r.ocorrencias, 0)

  // ── URLs de exportação ────────────────────────────────────────────────────
  const baseParams = `de=${de}&ate=${ate}${equipeId ? `&equipe_id=${equipeId}` : ''}`
  const pdfHref    = uidSelecionado
    ? `/api/ponto/relatorios/pdf?${baseParams}&usuario_id=${uidSelecionado}`
    : null
  const xlsxHref   = view === 'espelho' && uidSelecionado
    ? `/api/ponto/relatorios/xlsx?${baseParams}&usuario_id=${uidSelecionado}&view=espelho`
    : `/api/ponto/relatorios/xlsx?${baseParams}&view=${view}`

  // ── Render ─────────────────────────────────────────────────────────────────
  const periodos = [
    { value: 'hoje',          label: 'Hoje'   },
    { value: 'semana',        label: 'Semana' },
    { value: 'mes',           label: 'Mês'    },
    { value: 'ano',           label: 'Ano'    },
    { value: 'personalizado', label: 'Custom' },
  ]
  const views = [
    { value: 'gerencial', label: 'Relatório Gerencial', icon: <Users size={14} /> },
    { value: 'espelho',   label: 'Espelho de Ponto',    icon: <CalendarDays size={14} /> },
    { value: 'presenca',  label: 'Mapa de Presença',    icon: <UserCheck size={14} /> },
  ]

  return (
    <div className="space-y-5 max-w-7xl">

      {/* ── Barra de filtros ─────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 items-end justify-between">
        <form method="GET" className="flex flex-wrap gap-3 items-end">
          <input type="hidden" name="view" value={view} />

          {/* Período */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Período</label>
            <div className="flex gap-1 flex-wrap">
              {periodos.map((p) => (
                <button key={p.value} type="submit" name="periodo" value={p.value}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    periodo === p.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                  }`}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Datas personalizadas */}
          {(periodo === 'personalizado' || params.de) && (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">De</label>
                <input type="date" name="de" defaultValue={de}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Até</label>
                <input type="date" name="ate" defaultValue={ate}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </>
          )}

          {/* Equipe */}
          {equipes.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Equipe</label>
              <select name="equipe_id" defaultValue={equipeId}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[140px]">
                <option value="">Todas as equipes</option>
                {equipes.map((e) => (
                  <option key={e.id} value={e.id}>{e.nome}</option>
                ))}
              </select>
            </div>
          )}

          {/* Funcionário */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Funcionário</label>
            <select name="usuario_id" defaultValue={uidSelecionado ?? ''}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[160px]">
              <option value="">Todos</option>
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>{u.nome}</option>
              ))}
            </select>
          </div>

          <button type="submit"
            className="rounded-lg bg-gray-800 px-4 py-1.5 text-xs font-medium text-white hover:bg-gray-900 transition-colors">
            Filtrar
          </button>
        </form>

        {/* Exportação */}
        <div className="flex gap-2">
          {pdfHref ? (
            <a href={pdfHref}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 bg-white transition-colors">
              <Download size={13} /> Exportar PDF
            </a>
          ) : (
            <button disabled title="Selecione um funcionário no Espelho de Ponto para exportar PDF"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-400 cursor-not-allowed bg-gray-50">
              <Download size={13} /> Exportar PDF
            </button>
          )}
          <a href={xlsxHref}
            className="flex items-center gap-1.5 rounded-lg border border-green-200 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50 bg-white transition-colors">
            <FileSpreadsheet size={13} /> Exportar Excel
          </a>
        </div>
      </div>

      {/* ── Resumo Executivo ─────────────────────────────────────────────── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Resumo Executivo — Hoje
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <ExecCard
            icon={<Users size={16} className="text-blue-500" />}
            label="Funcionários"
            value={String(totalFunc)}
            sub="cadastrados ativos"
            color="blue"
          />
          <ExecCard
            icon={<CheckCircle2 size={16} className="text-green-500" />}
            label="Presentes Hoje"
            value={String(presentesHoje)}
            sub={`de ${totalFunc} esperados`}
            color="green"
          />
          <ExecCard
            icon={<XCircle size={16} className="text-red-500" />}
            label="Ausentes Hoje"
            value={String(ausentesHoje)}
            sub="sem registro de entrada"
            color={ausentesHoje > 0 ? 'red' : 'gray'}
          />
          <ExecCard
            icon={<TrendingUp size={16} className="text-blue-500" />}
            label="Extras Hoje"
            value={fmtMin(extraHoje)}
            sub="acima da jornada"
            color="blue"
          />
          <ExecCard
            icon={<Banknote size={16} className={totalBancoMin >= 0 ? 'text-blue-500' : 'text-red-500'} />}
            label="Banco Geral"
            value={fmtMinSaldo(totalBancoMin)}
            sub={`período ${periodoLabel(de, ate)}`}
            color={totalBancoMin >= 0 ? 'blue' : 'red'}
          />
          <ExecCard
            icon={<AlertCircle size={16} className={totalAtrasos > 0 ? 'text-amber-500' : 'text-gray-400'} />}
            label="Atrasos"
            value={String(totalAtrasos)}
            sub={`${totalOcorr} ocorrência${totalOcorr !== 1 ? 's' : ''} no período`}
            color={totalAtrasos > 0 ? 'amber' : 'gray'}
          />
        </div>
      </div>

      {/* ── Tabs de view ─────────────────────────────────────────────────── */}
      <div className="flex gap-1 border-b border-gray-200">
        {views.map((v) => (
          <a
            key={v.value}
            href={`/ponto/relatorios?view=${v.value}&periodo=${periodo}${uidSelecionado ? `&usuario_id=${uidSelecionado}` : ''}${params.de ? `&de=${de}&ate=${ate}` : ''}${equipeId ? `&equipe_id=${equipeId}` : ''}`}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              view === v.value
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {v.icon}
            {v.label}
          </a>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          VIEW: RELATÓRIO GERENCIAL
      ══════════════════════════════════════════════════════════════════ */}
      {view === 'gerencial' && (
        <div className="space-y-6">
          <GerencialView
            resumoEquipe={resumoEquipe}
            periodo={periodoLabel(de, ate)}
            de={de} ate={ate}
          />
          {resumoEquipe.length >= 2 && (
            <RankingView resumoEquipe={resumoEquipe} />
          )}
          {resumoEquipe.length > 0 && (
            <GraficosGerencial resumoEquipe={resumoEquipe} />
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          VIEW: ESPELHO DE PONTO
      ══════════════════════════════════════════════════════════════════ */}
      {view === 'espelho' && (
        <div className="space-y-6">
          <EspelhoView
            usuario={usuarioSelecionado}
            linhas={espelhoLinhas}
            resumo={periodoResumo}
            ocorrencias={ocorrenciasFuncionario}
            periodo={periodoLabel(de, ate)}
            de={de} ate={ate}
          />
          {espelhoLinhas.length > 0 && (
            <GraficosEspelho linhas={espelhoLinhas} />
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          VIEW: MAPA DE PRESENÇA
      ══════════════════════════════════════════════════════════════════ */}
      {view === 'presenca' && (
        <PresencaView
          dias={dias}
          usuarios={usuarios}
          pontos={pontosFiltrados}
          jornadaMap={jornadaMap}
          periodo={periodoLabel(de, ate)}
        />
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// RESUMO EXECUTIVO CARD
// ══════════════════════════════════════════════════════════════════════════════

function ExecCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  color?: 'blue' | 'green' | 'red' | 'amber' | 'gray'
}) {
  const valClass = color === 'blue'  ? 'text-blue-600'
    : color === 'green' ? 'text-green-600'
    : color === 'red'   ? 'text-red-500'
    : color === 'amber' ? 'text-amber-600'
    : 'text-gray-900'

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-1.5 text-gray-400 mb-1.5">{icon} <span className="text-xs">{label}</span></div>
      <p className={`text-xl font-bold font-mono ${valClass}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-0.5 leading-tight">{sub}</p>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// RELATÓRIO GERENCIAL
// ══════════════════════════════════════════════════════════════════════════════

function GerencialView({
  resumoEquipe, periodo, de, ate,
}: {
  resumoEquipe: ResumoPorUsuario[]
  periodo: string; de: string; ate: string
}) {
  if (resumoEquipe.length === 0) {
    return <EmptyState mensagem="Nenhum funcionário encontrado." />
  }

  const totalHorasPrev = resumoEquipe.reduce((a, r) => a + r.horasPrevistasMin, 0)
  const totalHorasTrab = resumoEquipe.reduce((a, r) => a + r.horasTrabalhadasMin, 0)
  const totalExtras    = resumoEquipe.reduce((a, r) => a + r.extrasMin, 0)
  const totalAtrasos   = resumoEquipe.reduce((a, r) => a + r.numAtrasos, 0)
  const totalBanco     = resumoEquipe.reduce((a, r) => a + r.bancoMin, 0)

  return (
    <div className="space-y-4">
      {/* KPIs do período */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <StatCard icon={<Users size={16} />}      label="Funcionários"      value={String(resumoEquipe.length)} />
        <StatCard icon={<Clock size={16} />}      label="Horas Previstas"   value={fmtMin(totalHorasPrev)} />
        <StatCard icon={<Clock size={16} />}      label="Horas Trabalhadas" value={fmtMin(totalHorasTrab)} />
        <StatCard icon={<TrendingUp size={16} />} label="Horas Extras"      value={fmtMin(totalExtras)} color="blue" />
        <StatCard
          icon={<Banknote size={16} />}
          label="Banco Geral"
          value={fmtMinSaldo(totalBanco)}
          color={totalBanco >= 0 ? 'blue' : 'red'}
        />
      </div>

      {/* Tabela */}
      <div>
        <SectionHeader title={`Período: ${periodo}`} subtitle={`${de} → ${ate}`} />
        <div className="rounded-xl border border-gray-200 bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                <th className="px-4 py-3 text-left">Funcionário</th>
                <th className="px-4 py-3 text-left">Cargo</th>
                <th className="px-4 py-3 text-right">Dias</th>
                <th className="px-4 py-3 text-right">Previsto</th>
                <th className="px-4 py-3 text-right">Trabalhado</th>
                <th className="px-4 py-3 text-right">Extras</th>
                <th className="px-4 py-3 text-right">Déficit</th>
                <th className="px-4 py-3 text-right">Atrasos</th>
                <th className="px-4 py-3 text-right">S. Antec.</th>
                <th className="px-4 py-3 text-right">Banco</th>
                <th className="px-4 py-3 text-right">Ocorr.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {resumoEquipe.map((r) => (
                <tr key={r.uid} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-blue-700">
                          {r.nome.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="font-medium text-gray-900 text-xs">{r.nome}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-500 bg-gray-100 rounded px-2 py-0.5">{r.cargo}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-gray-600">{r.diasTrabalhados}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-gray-500">{fmtMin(r.horasPrevistasMin)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-gray-900">{fmtMin(r.horasTrabalhadasMin)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {r.extrasMin > 0
                      ? <span className="text-blue-600 font-semibold">{fmtMin(r.extrasMin)}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {r.deficitMin > 0
                      ? <span className="text-red-500 font-semibold">{fmtMin(r.deficitMin)}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {r.numAtrasos > 0
                      ? <span className="text-amber-600 font-semibold">{r.numAtrasos} <span className="font-mono">({fmtMin(r.totalAtrasoMin)})</span></span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {r.numSaidasAntecipadas > 0
                      ? <span className="text-orange-500">{r.numSaidasAntecipadas}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold">
                    <span className={r.bancoMin >= 0 ? 'text-blue-600' : 'text-red-500'}>
                      {fmtMinSaldo(r.bancoMin)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {r.ocorrencias > 0
                      ? <span className="text-amber-600 font-semibold">{r.ocorrencias}</span>
                      : <span className="text-gray-300">0</span>}
                  </td>
                </tr>
              ))}
            </tbody>
            {resumoEquipe.length > 1 && (
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200 text-xs font-bold">
                  <td className="px-4 py-3 text-gray-700" colSpan={4}>Total</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-900">{fmtMin(totalHorasTrab)}</td>
                  <td className="px-4 py-3 text-right font-mono text-blue-600">{fmtMin(totalExtras)}</td>
                  <td className="px-4 py-3 text-right font-mono text-red-500">
                    {fmtMin(resumoEquipe.reduce((a, r) => a + r.deficitMin, 0))}
                  </td>
                  <td className="px-4 py-3 text-right text-amber-600">{totalAtrasos}</td>
                  <td className="px-4 py-3 text-right text-orange-500">
                    {resumoEquipe.reduce((a, r) => a + r.numSaidasAntecipadas, 0)}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono ${totalBanco >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                    {fmtMinSaldo(totalBanco)}
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// RANKING DE COLABORADORES
// ══════════════════════════════════════════════════════════════════════════════

function RankingView({ resumoEquipe }: { resumoEquipe: ResumoPorUsuario[] }) {
  const maisPontuais = [...resumoEquipe]
    .sort((a, b) => a.numAtrasos - b.numAtrasos)
    .slice(0, 3)

  const maisExtras = [...resumoEquipe]
    .sort((a, b) => b.extrasMin - a.extrasMin)
    .filter((r) => r.extrasMin > 0)
    .slice(0, 3)

  const maiorBancoPos = [...resumoEquipe]
    .sort((a, b) => b.bancoMin - a.bancoMin)
    .filter((r) => r.bancoMin > 0)
    .slice(0, 3)

  const maiorBancoNeg = [...resumoEquipe]
    .sort((a, b) => a.bancoMin - b.bancoMin)
    .filter((r) => r.bancoMin < 0)
    .slice(0, 3)

  const maiorPresenca = [...resumoEquipe]
    .sort((a, b) => b.diasTrabalhados - a.diasTrabalhados)
    .slice(0, 3)

  return (
    <div>
      <SectionHeader title="Ranking de Colaboradores" subtitle="Top 3 por categoria no período" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        <RankCard
          title="Mais Pontuais"
          icon={<Star size={14} className="text-amber-500" />}
          items={maisPontuais.map((r, i) => ({
            nome: r.nome,
            value: r.numAtrasos === 0 ? 'Sem atrasos' : `${r.numAtrasos} atraso${r.numAtrasos !== 1 ? 's' : ''}`,
            medal: ['🥇','🥈','🥉'][i],
            positive: r.numAtrasos === 0,
          }))}
          emptyText="Todos com atrasos"
        />
        <RankCard
          title="Mais Horas Extras"
          icon={<TrendingUp size={14} className="text-blue-500" />}
          items={maisExtras.map((r, i) => ({
            nome: r.nome,
            value: fmtMin(r.extrasMin),
            medal: ['🥇','🥈','🥉'][i],
            positive: true,
          }))}
          emptyText="Nenhum com extras"
        />
        <RankCard
          title="Maior Banco Positivo"
          icon={<ArrowUpRight size={14} className="text-blue-500" />}
          items={maiorBancoPos.map((r, i) => ({
            nome: r.nome,
            value: fmtMinSaldo(r.bancoMin),
            medal: ['🥇','🥈','🥉'][i],
            positive: true,
          }))}
          emptyText="Nenhum com saldo positivo"
        />
        <RankCard
          title="Maior Banco Negativo"
          icon={<ArrowDownRight size={14} className="text-red-500" />}
          items={maiorBancoNeg.map((r, i) => ({
            nome: r.nome,
            value: fmtMinSaldo(r.bancoMin),
            medal: ['⚠️','',''][i],
            positive: false,
          }))}
          emptyText="Nenhum com déficit"
        />
        <RankCard
          title="Maior Presença"
          icon={<UserCheck size={14} className="text-green-500" />}
          items={maiorPresenca.map((r, i) => ({
            nome: r.nome,
            value: `${r.diasTrabalhados} dia${r.diasTrabalhados !== 1 ? 's' : ''}`,
            medal: ['🥇','🥈','🥉'][i],
            positive: true,
          }))}
          emptyText="Sem dados"
        />
      </div>
    </div>
  )
}

function RankCard({ title, icon, items, emptyText }: {
  title: string
  icon: React.ReactNode
  items: { nome: string; value: string; medal: string; positive: boolean }[]
  emptyText: string
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-1.5 mb-3">
        {icon}
        <p className="text-xs font-semibold text-gray-700">{title}</p>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-gray-400 italic">{emptyText}</p>
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm shrink-0">{item.medal}</span>
                <span className="text-xs text-gray-700 truncate">{item.nome.split(' ')[0]}</span>
              </div>
              <span className={`text-xs font-mono font-semibold shrink-0 ${item.positive ? 'text-blue-600' : 'text-red-500'}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ESPELHO DE PONTO INDIVIDUAL
// ══════════════════════════════════════════════════════════════════════════════

function EspelhoView({
  usuario, linhas, resumo, ocorrencias, periodo, de, ate,
}: {
  usuario: { id: string; nome: string; cargo: string } | null
  linhas: EspelhoLinha[]
  resumo: PeriodoResumo | null
  ocorrencias: PontoComUsuario[]
  periodo: string; de: string; ate: string
}) {
  if (!usuario) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center">
        <CalendarDays size={32} className="text-gray-300 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-500">Selecione um funcionário no filtro acima</p>
        <p className="text-xs text-gray-400 mt-1">para visualizar o espelho de ponto individual</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho do funcionário */}
      <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4">
        <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
          <span className="text-lg font-bold text-blue-700">{usuario.nome.charAt(0).toUpperCase()}</span>
        </div>
        <div className="flex-1">
          <p className="text-base font-semibold text-gray-900">{usuario.nome}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            <span className="bg-gray-100 rounded px-2 py-0.5 mr-2">{usuario.cargo}</span>
            Período: <strong>{periodo}</strong>
            <span className="text-gray-400 ml-2">{de} → {ate}</span>
          </p>
        </div>
        <div className="text-right text-xs text-gray-400">
          <p>Espelho de Ponto</p>
          <p className="font-medium text-gray-600">{linhas.filter((l) => l.presente).length} dias trabalhados</p>
        </div>
      </div>

      {/* Tabela dia a dia */}
      <div>
        <SectionHeader title="Espelho de Ponto" subtitle="Registro diário de horários" />
        <div className="rounded-xl border border-gray-200 bg-white overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-3 py-3 text-left  font-semibold text-gray-500 w-20">Data</th>
                <th className="px-3 py-3 text-center font-semibold text-gray-500">Entrada</th>
                <th className="px-3 py-3 text-center font-semibold text-gray-500">Saída Alm.</th>
                <th className="px-3 py-3 text-center font-semibold text-gray-500">Retorno</th>
                <th className="px-3 py-3 text-center font-semibold text-gray-500">Saída</th>
                <th className="px-3 py-3 text-right  font-semibold text-gray-500">Horas</th>
                <th className="px-3 py-3 text-right  font-semibold text-gray-500">Atraso</th>
                <th className="px-3 py-3 text-right  font-semibold text-gray-500">Extra</th>
                <th className="px-3 py-3 text-right  font-semibold text-gray-500">Saldo</th>
                <th className="px-3 py-3 text-left   font-semibold text-gray-500">Observações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {linhas.map((linha) => {
                const isWeekend = linha.fimDeSemana
                const isAbsent  = linha.diaUtil && !linha.presente
                const hasDelay  = linha.atrasoMin > 0
                const hasExtra  = linha.extrasMin > 0

                const rowBg = isWeekend ? 'bg-gray-50/80 text-gray-400'
                  : isAbsent  ? 'bg-red-50/60'
                  : hasDelay && !hasExtra ? 'bg-amber-50/50'
                  : hasExtra  ? 'bg-blue-50/30'
                  : ''

                return (
                  <tr key={linha.data} className={`${rowBg} hover:brightness-95 transition-all`}>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <p className="font-semibold text-gray-800">{fmtDataAbrev(linha.data)}</p>
                      <p className="text-gray-400">{fmtDiaSemana(linha.diaSemana)}</p>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {linha.presente ? fmtHoraISO(linha.entrada) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {linha.saidaAlmoco ? fmtHoraISO(linha.saidaAlmoco) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {linha.retornoAlmoco ? fmtHoraISO(linha.retornoAlmoco) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {linha.saida ? fmtHoraISO(linha.saida) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-gray-900">
                      {linha.presente ? fmtMin(linha.horasTrabalhadasMin) : (
                        isWeekend ? <span className="text-gray-300 font-normal text-[10px]">FDS</span>
                        : linha.diaUtil ? <span className="text-red-500 font-semibold text-[10px]">FALTA</span>
                        : <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono">
                      {linha.atrasoMin > 0
                        ? <span className="text-amber-600 font-semibold">{fmtMin(linha.atrasoMin)}</span>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono">
                      {linha.extrasMin > 0
                        ? <span className="text-blue-600 font-semibold">{fmtMin(linha.extrasMin)}</span>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold">
                      {linha.presente || linha.diaUtil ? (
                        <span className={linha.saldoMin >= 0 ? 'text-blue-600' : 'text-red-500'}>
                          {fmtMinSaldo(linha.saldoMin)}
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 max-w-[200px]">
                      {linha.observacao ? (
                        <span className="text-amber-700 italic truncate block" title={linha.observacao}>
                          {linha.observacao}
                        </span>
                      ) : (
                        linha.statusOcorrencia !== 'nenhuma' ? (
                          <span className={`text-[10px] font-medium ${STATUS_OC_COLOR[linha.statusOcorrencia]}`}>
                            {STATUS_OC_LABEL[linha.statusOcorrencia]}
                          </span>
                        ) : <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Legenda */}
        <div className="flex gap-4 mt-2 text-xs text-gray-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-100 border border-red-200 inline-block" /> Falta</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-100 border border-amber-200 inline-block" /> Atraso</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-100 border border-blue-200 inline-block" /> Hora extra</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-gray-100 border border-gray-200 inline-block" /> Fim de semana</span>
        </div>
      </div>

      {/* Resumo do período */}
      {resumo && (
        <div>
          <SectionHeader title="Resumo do Período" subtitle={periodo} />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ResumoCard label="Dias úteis"        value={String(resumo.diasUteis)}                    sub={`${resumo.diasTrabalhados} trabalhados · ${resumo.diasFalta} faltas`} />
            <ResumoCard label="Horas Previstas"   value={fmtMin(resumo.horasPrevistasMin)}           sub="conforme jornada" />
            <ResumoCard label="Horas Trabalhadas" value={fmtMin(resumo.horasTrabalhadasMin)}         sub={resumo.horasTrabalhadasMin > resumo.horasPrevistasMin ? 'acima do previsto' : 'abaixo do previsto'} />
            <ResumoCard label="Banco de Horas"    value={fmtMinSaldo(resumo.bancoMin)}               sub="saldo acumulado no período"
              valueColor={resumo.bancoMin >= 0 ? 'text-blue-600' : 'text-red-500'} />
            <ResumoCard label="Horas Extras"      value={fmtMin(resumo.extrasMin)}                   sub="acima da jornada" valueColor="text-blue-600" />
            <ResumoCard label="Déficit"           value={fmtMin(resumo.deficitMin)}                  sub="abaixo da jornada" valueColor={resumo.deficitMin > 0 ? 'text-red-500' : undefined} />
            <ResumoCard
              label="Atrasos"
              value={`${resumo.numAtrasos} ocorrência${resumo.numAtrasos !== 1 ? 's' : ''}`}
              sub={`Total: ${fmtMin(resumo.totalAtrasoMin)}`}
              valueColor={resumo.numAtrasos > 0 ? 'text-amber-600' : undefined}
            />
            <ResumoCard
              label="Saídas Antecipadas"
              value={`${resumo.numSaidasAntecipadas} ocorrência${resumo.numSaidasAntecipadas !== 1 ? 's' : ''}`}
              sub={`Total: ${fmtMin(resumo.totalSaidaAntecipadaMin)}`}
              valueColor={resumo.numSaidasAntecipadas > 0 ? 'text-orange-500' : undefined}
            />
          </div>
        </div>
      )}

      {/* Ocorrências */}
      {ocorrencias.length > 0 && (
        <div>
          <SectionHeader title="Ocorrências" subtitle={`${ocorrencias.length} registro${ocorrencias.length !== 1 ? 's' : ''} com justificativa`} />
          <div className="space-y-3">
            {ocorrencias.map((p) => {
              const ocStatus = p.status_ocorrencia as StatusOcorrencia
              const dia = new Intl.DateTimeFormat('pt-BR').format(new Date(p.data + 'T00:00:00'))
              return (
                <div key={p.id} className="rounded-xl border border-gray-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="text-xs font-bold text-gray-700">{dia}</p>
                        {p.entrada && (
                          <span className="text-xs text-gray-500">
                            Entrada: <strong className="font-mono">{fmtHoraISO(p.entrada)}</strong>
                          </span>
                        )}
                        {p.saida && (
                          <span className="text-xs text-gray-500">
                            Saída: <strong className="font-mono">{fmtHoraISO(p.saida)}</strong>
                          </span>
                        )}
                      </div>
                      {p.observacao && (
                        <div className="rounded-lg bg-amber-50 border border-amber-100 px-3 py-2 text-xs text-amber-800">
                          <span className="font-semibold">Justificativa: </span>
                          {p.observacao}
                        </div>
                      )}
                      {p.observacao_gestor && (
                        <div className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-2 text-xs text-blue-800">
                          <span className="font-semibold">Obs. do Gestor: </span>
                          {p.observacao_gestor}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        ocStatus === 'aprovada'  ? 'bg-green-100 text-green-700'
                        : ocStatus === 'rejeitada' ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                      }`}>
                        {STATUS_OCORRENCIA_LABEL[ocStatus]}
                      </span>
                    </div>
                  </div>
                  {ocStatus === 'aprovada' && p.analisado_em && (
                    <p className="text-xs text-gray-400 mt-2">
                      Analisado em {new Intl.DateTimeFormat('pt-BR', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      }).format(new Date(p.analisado_em))}
                    </p>
                  )}
                  {ocStatus === 'pendente' && (
                    <div className="mt-3">
                      <OcorrenciaCard ponto={p} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// MAPA DE PRESENÇA
// ══════════════════════════════════════════════════════════════════════════════

function PresencaView({
  dias, usuarios, pontos, jornadaMap, periodo,
}: {
  dias: string[]
  usuarios: { id: string; nome: string; cargo: string }[]
  pontos: PontoComUsuario[]
  jornadaMap: Map<number, JornadaDia>
  periodo: string
}) {
  if (usuarios.length === 0) return <EmptyState mensagem="Nenhum funcionário encontrado." />

  const presentes = new Set<string>()
  for (const p of pontos) {
    if (p.entrada) presentes.add(`${p.usuario_id}-${p.data}`)
  }

  const diasExib = dias.slice(0, 31)

  return (
    <div className="space-y-4">
      <SectionHeader title="Mapa de Presença" subtitle={`${periodo} — ${diasExib.length} dias`} />

      <div className="rounded-xl border border-gray-200 bg-white overflow-x-auto">
        <table className="text-xs border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-3 py-2.5 text-left font-semibold text-gray-600 w-36 sticky left-0 bg-gray-50 z-10">
                Funcionário
              </th>
              {diasExib.map((d) => {
                const ds    = diaSemanaDeData(d)
                const jour  = jornadaMap.get(ds)
                const isDia = jour?.ativo ?? false
                const isWknd = ds === 0 || ds === 6
                return (
                  <th key={d}
                    className={`px-1 py-1.5 text-center font-medium w-9 ${isWknd ? 'text-gray-400' : isDia ? 'text-gray-700' : 'text-gray-400'}`}
                  >
                    <p>{fmtDataAbrev(d).split('/')[0]}</p>
                    <p className="font-normal text-gray-400">{fmtDiaSemana(ds).slice(0, 1)}</p>
                  </th>
                )
              })}
              <th className="px-3 py-2.5 text-right font-semibold text-gray-600 w-16">%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {usuarios.map((u) => {
              const diasUteis = diasExib.filter((d) => jornadaMap.get(diaSemanaDeData(d))?.ativo).length
              const diasTrab  = diasExib.filter((d) => presentes.has(`${u.id}-${d}`)).length
              const pct       = diasUteis > 0 ? Math.round((diasTrab / diasUteis) * 100) : 100

              return (
                <tr key={u.id} className="hover:bg-gray-50/50">
                  <td className="px-3 py-2 sticky left-0 bg-white border-r border-gray-100 z-10">
                    <p className="font-medium text-gray-900 truncate max-w-[120px]">{u.nome}</p>
                    <p className="text-gray-400 truncate">{u.cargo}</p>
                  </td>
                  {diasExib.map((d) => {
                    const ds     = diaSemanaDeData(d)
                    const jour   = jornadaMap.get(ds)
                    const isDia  = jour?.ativo ?? false
                    const isWknd = ds === 0 || ds === 6
                    const isPresente = presentes.has(`${u.id}-${d}`)

                    if (isWknd || !isDia) {
                      return (
                        <td key={d} className="text-center py-2 px-0.5">
                          <span className="text-gray-200 text-base">—</span>
                        </td>
                      )
                    }
                    return (
                      <td key={d} className="text-center py-2 px-0.5">
                        {isPresente
                          ? <CheckCircle2 size={15} className="text-green-500 mx-auto" />
                          : <XCircle     size={15} className="text-red-400   mx-auto" />
                        }
                      </td>
                    )
                  })}
                  <td className="px-3 py-2 text-right">
                    <span className={`font-semibold font-mono ${pct >= 90 ? 'text-green-600' : pct >= 75 ? 'text-amber-600' : 'text-red-500'}`}>
                      {pct}%
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex gap-5 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-green-500" /> Presente</span>
        <span className="flex items-center gap-1.5"><XCircle      size={14} className="text-red-400"   /> Ausente</span>
        <span className="flex items-center gap-1.5"><Minus        size={14} className="text-gray-300"  /> Fim de semana / Inativo</span>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// Sub-componentes
// ══════════════════════════════════════════════════════════════════════════════

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div>
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }: {
  icon: React.ReactNode; label: string; value: string; color?: 'blue' | 'red'
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-1.5 text-gray-400 mb-1">{icon} <span className="text-xs">{label}</span></div>
      <p className={`text-lg font-bold font-mono ${color === 'blue' ? 'text-blue-600' : color === 'red' ? 'text-red-500' : 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  )
}

function ResumoCard({ label, value, sub, valueColor }: {
  label: string; value: string; sub?: string; valueColor?: string
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
      <p className="text-xs text-gray-400 font-medium mb-1">{label}</p>
      <p className={`text-xl font-bold font-mono ${valueColor ?? 'text-gray-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

function EmptyState({ mensagem }: { mensagem: string }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
      <p className="text-sm text-gray-500">{mensagem}</p>
    </div>
  )
}
