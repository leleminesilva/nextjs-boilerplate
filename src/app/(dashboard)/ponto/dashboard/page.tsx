import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDashboardData } from '@/features/ponto/services/dashboard.service'
import type { StatusColaborador } from '@/features/ponto/services/dashboard.service'
import { AutoRefresh } from '@/features/ponto/components/AutoRefresh'
import { DashboardMapa } from '@/features/ponto/components/DashboardMapa'
import { OcorrenciaCard } from '@/features/ponto/components/OcorrenciaCard'
import {
  Users, UserCheck, UserX, Coffee, Clock, TrendingUp,
  Wallet, AlertTriangle, ChevronUp, ChevronDown,
  AlertCircle, Info,
} from 'lucide-react'

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtMin(min: number): string {
  const sign = min < 0 ? '-' : ''
  const h = Math.floor(Math.abs(min) / 60)
  const m = Math.abs(min) % 60
  return `${sign}${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
}

function fmtHora(iso: string | null): string {
  if (!iso) return '--:--'
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

// ── Badge de status ───────────────────────────────────────────────────────────

const STATUS_META: Record<StatusColaborador, { label: string; bg: string; text: string; dot: string }> = {
  trabalhando:  { label: 'Trabalhando',   bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  retornando:   { label: 'Retornou',      bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-500'    },
  em_almoco:    { label: 'Em almoço',     bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-500'   },
  almoco_longo: { label: 'Almoço longo',  bg: 'bg-orange-100',  text: 'text-orange-700',  dot: 'bg-orange-500'  },
  encerrado:    { label: 'Encerrado',     bg: 'bg-gray-100',    text: 'text-gray-600',    dot: 'bg-gray-400'    },
  ausente:      { label: 'Ausente',       bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400'    },
  atrasado:     { label: 'Atrasado',      bg: 'bg-red-100',     text: 'text-red-700',     dot: 'bg-red-500'     },
  folga:        { label: 'Folga/SD',      bg: 'bg-slate-100',   text: 'text-slate-500',   dot: 'bg-slate-300'   },
}

function StatusBadge({ status }: { status: StatusColaborador }) {
  const m = STATUS_META[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${m.bg} ${m.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  )
}

// ── Card estatística ──────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  color: string
  sub?: string
}

function StatCard({ label, value, icon, color, sub }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 flex items-start gap-3">
      <div className={`rounded-lg p-2 ${color}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 truncate">{label}</p>
        <p className="text-xl font-bold text-gray-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ── Gráfico de presença semanal (SVG) ─────────────────────────────────────────

function GraficoPresencaSemanal({
  dados,
}: {
  dados: { label: string; presentes: number; total: number; pct: number }[]
}) {
  if (dados.length === 0) return null
  const W = 480; const H = 120; const pad = { t: 10, r: 16, b: 32, l: 36 }
  const chartW = W - pad.l - pad.r
  const chartH = H - pad.t - pad.b
  const maxVal = Math.max(...dados.map((d) => d.total), 1)
  const barW = Math.min(36, (chartW / dados.length) - 6)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 120 }}>
      {[0, 25, 50, 75, 100].map((pct) => {
        const y = pad.t + chartH - (chartH * pct) / 100
        return (
          <g key={pct}>
            <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="#F3F4F6" strokeWidth={1} />
            <text x={pad.l - 4} y={y + 3} fontSize={8} fill="#9CA3AF" textAnchor="end">{pct}%</text>
          </g>
        )
      })}
      {dados.map((d, i) => {
        const x = pad.l + (i / dados.length) * chartW + (chartW / dados.length) / 2 - barW / 2
        const barH = (chartH * d.presentes) / maxVal
        const y = pad.t + chartH - barH
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={barW} height={barH} rx={3} fill="#3B82F6" opacity={0.8} />
            <text x={x + barW / 2} y={H - pad.b + 12} fontSize={9} fill="#6B7280" textAnchor="middle">{d.label}</text>
            <text x={x + barW / 2} y={y - 3} fontSize={9} fill="#374151" textAnchor="middle">{d.pct}%</text>
          </g>
        )
      })}
    </svg>
  )
}

// ── Página ────────────────────────────────────────────────────────────────────

interface SearchParams {
  equipe?: string
}

export default async function DashboardRHPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  if (!perfil || !['administrador', 'gestor'].includes(perfil.cargo)) {
    redirect('/ponto/meu')
  }

  const data = await getDashboardData(sp.equipe)
  if (!data) redirect('/ponto/meu')

  const { colaboradores, alertas, equipesStatus, ocorrenciasPendentes, bancoHorasRanking, presencaSemanal, stats } = data

  const topPositivo  = [...bancoHorasRanking].sort((a, b) => b.bancoMin - a.bancoMin).slice(0, 5)
  const topNegativo  = [...bancoHorasRanking].sort((a, b) => a.bancoMin - b.bancoMin).slice(0, 5)
  const topExtras    = [...bancoHorasRanking].sort((a, b) => b.extrasMin - a.extrasMin).slice(0, 5)

  const atualizadoEm = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).format(new Date(data.atualizadoEm))

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Dashboard RH</h2>
          <p className="text-xs text-gray-400 mt-0.5">Calculado às {atualizadoEm}</p>
        </div>
        <AutoRefresh intervalMs={30000} />
      </div>

      {/* Filtro de equipe */}
      {equipesStatus.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500 font-medium">Equipe:</span>
          <a
            href="/ponto/dashboard"
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              !sp.equipe
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            Todas
          </a>
          {equipesStatus.map((eq) => (
            <a
              key={eq.id}
              href={`/ponto/dashboard?equipe=${eq.id}`}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                sp.equipe === eq.id
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {eq.nome}
            </a>
          ))}
        </div>
      )}

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Ativos hoje"
          value={stats.totalAtivos}
          icon={<Users size={16} className="text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          label="Presentes"
          value={stats.presentesHoje}
          icon={<UserCheck size={16} className="text-emerald-600" />}
          color="bg-emerald-50"
          sub={stats.totalAtivos > 0 ? `${Math.round((stats.presentesHoje / stats.totalAtivos) * 100)}%` : undefined}
        />
        <StatCard
          label="Ausentes"
          value={stats.ausentesHoje}
          icon={<UserX size={16} className="text-red-600" />}
          color="bg-red-50"
        />
        <StatCard
          label="Em almoço"
          value={stats.emAlmocoHoje}
          icon={<Coffee size={16} className="text-amber-600" />}
          color="bg-amber-50"
        />
        <StatCard
          label="Atrasados"
          value={stats.atrasadosHoje}
          icon={<Clock size={16} className="text-orange-600" />}
          color="bg-orange-50"
        />
        <StatCard
          label="Extras hoje"
          value={fmtMin(stats.extrasHojeMin)}
          icon={<TrendingUp size={16} className="text-violet-600" />}
          color="bg-violet-50"
        />
        <StatCard
          label="Banco geral"
          value={fmtMin(stats.bancoGeralMin)}
          icon={<Wallet size={16} className={stats.bancoGeralMin >= 0 ? 'text-emerald-600' : 'text-red-600'} />}
          color={stats.bancoGeralMin >= 0 ? 'bg-emerald-50' : 'bg-red-50'}
        />
        <StatCard
          label="Ocorrências"
          value={stats.ocorrenciasPendentes}
          icon={<AlertTriangle size={16} className="text-amber-600" />}
          color="bg-amber-50"
          sub="pendentes"
        />
      </div>

      {/* Alertas */}
      {alertas.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Alertas ({alertas.length})</h3>
          <div className="space-y-2">
            {alertas.map((alerta, i) => {
              const colors = {
                danger:  { bg: 'bg-red-50 border-red-200',    icon: 'text-red-500',    text: 'text-red-800'   },
                warning: { bg: 'bg-amber-50 border-amber-200', icon: 'text-amber-500',  text: 'text-amber-800' },
                info:    { bg: 'bg-blue-50 border-blue-200',   icon: 'text-blue-500',   text: 'text-blue-800'  },
              }[alerta.gravidade]
              return (
                <div key={i} className={`flex items-start gap-3 rounded-xl border p-3 ${colors.bg}`}>
                  <AlertCircle size={14} className={`mt-0.5 shrink-0 ${colors.icon}`} />
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${colors.text}`}>{alerta.nomeColaborador}</p>
                    <p className={`text-xs mt-0.5 ${colors.text} opacity-80`}>{alerta.descricao}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Tabela de status em tempo real */}
      <section>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Status em tempo real</h3>
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Colaborador</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Equipe</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Último reg.</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Local</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {colaboradores.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-sm">{c.nome}</p>
                      <p className="text-xs text-gray-400">{c.cargo}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{c.equipeNome ?? '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-xs text-gray-600 font-mono">{fmtHora(c.ultimoRegistroEm)}</td>
                    <td className="px-4 py-3 text-xs text-gray-400 max-w-[160px] truncate">
                      {c.localUltimoRegistro ?? '—'}
                    </td>
                  </tr>
                ))}
                {colaboradores.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400">
                      Nenhum colaborador encontrado
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Mapa */}
      <section>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Localização dos colaboradores</h3>
        <DashboardMapa colaboradores={colaboradores} />
      </section>

      {/* Painel por equipes */}
      {equipesStatus.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Painel por equipe</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {equipesStatus.map((eq) => (
              <div key={eq.id} className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">{eq.nome}</p>
                  <span className="text-xs text-gray-400">{eq.totalMembros} membros</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-emerald-600">{eq.presentes}</p>
                    <p className="text-xs text-gray-400">Presentes</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-red-500">{eq.ausentes}</p>
                    <p className="text-xs text-gray-400">Ausentes</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-amber-500">{eq.emAlmoco}</p>
                    <p className="text-xs text-gray-400">Almoço</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-400">{eq.encerrados}</p>
                    <p className="text-xs text-gray-400">Saíram</p>
                  </div>
                </div>
                {/* Mini barra de presença */}
                <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${eq.totalMembros > 0 ? (eq.presentes / eq.totalMembros) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Presença semanal */}
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Presença — últimos 7 dias</h3>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            {presencaSemanal.length > 0 ? (
              <GraficoPresencaSemanal dados={presencaSemanal} />
            ) : (
              <div className="h-24 flex items-center justify-center">
                <p className="text-xs text-gray-400">Sem dados de presença</p>
              </div>
            )}
          </div>
        </section>

        {/* Banco de horas ranking */}
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Banco de horas — mês atual</h3>
          <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100">
            <div className="grid grid-cols-2 gap-px">
              {/* Top positivo */}
              <div className="p-3">
                <p className="text-xs font-semibold text-emerald-600 mb-2 flex items-center gap-1">
                  <ChevronUp size={12} /> Maior banco positivo
                </p>
                <div className="space-y-1.5">
                  {topPositivo.filter((b) => b.bancoMin > 0).slice(0, 3).map((b) => (
                    <div key={b.uid} className="flex items-center justify-between">
                      <span className="text-xs text-gray-700 truncate max-w-[80px]">{b.nome.split(' ')[0]}</span>
                      <span className="text-xs font-mono font-semibold text-emerald-600">+{fmtMin(b.bancoMin)}</span>
                    </div>
                  ))}
                  {topPositivo.filter((b) => b.bancoMin > 0).length === 0 && (
                    <p className="text-xs text-gray-400">—</p>
                  )}
                </div>
              </div>
              {/* Top negativo */}
              <div className="p-3 border-l border-gray-100">
                <p className="text-xs font-semibold text-red-500 mb-2 flex items-center gap-1">
                  <ChevronDown size={12} /> Maior déficit
                </p>
                <div className="space-y-1.5">
                  {topNegativo.filter((b) => b.bancoMin < 0).slice(0, 3).map((b) => (
                    <div key={b.uid} className="flex items-center justify-between">
                      <span className="text-xs text-gray-700 truncate max-w-[80px]">{b.nome.split(' ')[0]}</span>
                      <span className="text-xs font-mono font-semibold text-red-500">{fmtMin(b.bancoMin)}</span>
                    </div>
                  ))}
                  {topNegativo.filter((b) => b.bancoMin < 0).length === 0 && (
                    <p className="text-xs text-gray-400">—</p>
                  )}
                </div>
              </div>
            </div>
            {/* Mais extras */}
            <div className="p-3">
              <p className="text-xs font-semibold text-violet-600 mb-2 flex items-center gap-1">
                <TrendingUp size={12} /> Mais horas extras no mês
              </p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                {topExtras.filter((b) => b.extrasMin > 0).slice(0, 4).map((b) => (
                  <div key={b.uid} className="flex items-center justify-between">
                    <span className="text-xs text-gray-700 truncate">{b.nome.split(' ')[0]}</span>
                    <span className="text-xs font-mono font-semibold text-violet-600">{fmtMin(b.extrasMin)}</span>
                  </div>
                ))}
                {topExtras.filter((b) => b.extrasMin > 0).length === 0 && (
                  <p className="text-xs text-gray-400">—</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Ocorrências pendentes */}
      {ocorrenciasPendentes.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            Ocorrências pendentes
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
              {ocorrenciasPendentes.length}
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ocorrenciasPendentes.map((p) => (
              <OcorrenciaCard key={p.id} ponto={p} />
            ))}
          </div>
        </section>
      )}

      {alertas.length === 0 && ocorrenciasPendentes.length === 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <Info size={14} className="text-emerald-600 shrink-0" />
          <p className="text-sm text-emerald-700">Tudo em ordem — nenhuma ocorrência ou alerta pendente.</p>
        </div>
      )}
    </div>
  )
}
