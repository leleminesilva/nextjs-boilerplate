import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  getPontosEquipeHoje,
  getOcorrenciasPendentes,
  getRegistrosAdicionaisEquipe,
} from '@/features/ponto/services/ponto.service'
import { getJornada } from '@/features/ponto/services/jornada.service'
import { getBancoDeHorasEquipe } from '@/features/ponto/services/banco-horas.service'
import { OcorrenciaCard } from '@/features/ponto/components/OcorrenciaCard'
import {
  calcularStatusPresenca, calcularHorasTrabalhadas, calcularSaldo,
  fmtHora, fmtHoras, fmtSaldo, type JornadaDia,
} from '@/features/ponto/types'
import { MapPin, Users, UserCheck, UserX, AlertTriangle, TrendingUp, Banknote } from 'lucide-react'

function hojeISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default async function EquipePage() {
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

  const hoje = hojeISO()

  const [pontos, ocorrencias, adicionais, jornada, dashboardData] = await Promise.all([
    getPontosEquipeHoje(),
    getOcorrenciasPendentes(),
    getRegistrosAdicionaisEquipe(hoje, hoje),
    getJornada(),
    getBancoDeHorasEquipe(),
  ])

  const jornadaMap = new Map<number, JornadaDia>()
  for (const j of jornada) jornadaMap.set(j.dia_semana, j)
  const diaSemana   = new Date().getDay()
  const jornadaHoje = jornadaMap.get(diaSemana) ?? null

  const trabalhando = pontos.filter((p) => calcularStatusPresenca(p) === 'trabalhando')
  const almoco      = pontos.filter((p) => calcularStatusPresenca(p) === 'almoco')
  const fora        = pontos.filter((p) => calcularStatusPresenca(p) === 'fora')

  const adicionaisPorUsuario = new Map<string, typeof adicionais>()
  for (const a of adicionais) {
    const arr = adicionaisPorUsuario.get(a.usuario_id) ?? []
    arr.push(a)
    adicionaisPorUsuario.set(a.usuario_id, arr)
  }

  return (
    <div className="space-y-6 max-w-5xl">

      {/* ── Dashboard gerencial ─────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <DashCard
          icon={<UserCheck size={18} className="text-green-600" />}
          label="Presentes"
          value={String(dashboardData.totalPresentes)}
          bg="bg-green-50 border-green-200"
          textColor="text-green-700"
        />
        <DashCard
          icon={<UserX size={18} className="text-red-500" />}
          label="Ausentes"
          value={String(dashboardData.totalAusentes)}
          bg="bg-red-50 border-red-200"
          textColor="text-red-700"
        />
        <DashCard
          icon={<AlertTriangle size={18} className="text-amber-500" />}
          label="Atrasos hoje"
          value={String(dashboardData.atrasosHoje)}
          bg="bg-amber-50 border-amber-200"
          textColor="text-amber-700"
        />
        <DashCard
          icon={<TrendingUp size={18} className="text-blue-500" />}
          label="Extras hoje"
          value={String(dashboardData.extrasHoje)}
          bg="bg-blue-50 border-blue-200"
          textColor="text-blue-700"
        />
        <DashCard
          icon={<Banknote size={18} className="text-purple-500" />}
          label="Banco do mês"
          value={fmtSaldo(dashboardData.bancoTotal)}
          bg="bg-purple-50 border-purple-200"
          textColor={dashboardData.bancoTotal >= 0 ? 'text-blue-700' : 'text-red-700'}
        />
        <DashCard
          icon={<Users size={18} className="text-gray-500" />}
          label="Ocorrências"
          value={String(ocorrencias.length)}
          bg="bg-gray-50 border-gray-200"
          textColor="text-gray-700"
        />
      </div>

      {/* ── Status em tempo real ────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatusGroup cor="green" emoji="🟢" label="Trabalhando" pontos={trabalhando} />
        <StatusGroup cor="amber" emoji="🟡" label="Em almoço"   pontos={almoco} />
        <StatusGroup cor="gray"  emoji="🔴" label="Fora"        pontos={fora} />
      </div>

      {/* ── Registro detalhado ──────────────────────────────── */}
      {pontos.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Registros de hoje ({pontos.length})
          </h2>
          <div className="rounded-xl border border-gray-200 bg-white overflow-hidden divide-y divide-gray-100">
            {pontos.map((ponto) => {
              const horas  = calcularHorasTrabalhadas(ponto)
              const saldo  = calcularSaldo(ponto, jornadaHoje)
              const status = calcularStatusPresenca(ponto)
              const ads    = adicionaisPorUsuario.get(ponto.usuario_id) ?? []

              return (
                <div key={ponto.id} className="p-4 space-y-3">
                  {/* Linha principal */}
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                      <span className="text-sm font-semibold text-gray-600">
                        {ponto.usuario.nome.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{ponto.usuario.nome}</p>
                        <span className="text-xs text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">
                          {ponto.usuario.cargo}
                        </span>
                        <StatusDot status={status} />
                      </div>

                      {/* Horários */}
                      <div className="flex gap-3 text-xs text-gray-500 mt-1 flex-wrap">
                        {ponto.entrada        && <span>Entrada {fmtHora(ponto.entrada)}</span>}
                        {ponto.saida_almoco   && <span>Almoço {fmtHora(ponto.saida_almoco)}</span>}
                        {ponto.retorno_almoco && <span>Retorno {fmtHora(ponto.retorno_almoco)}</span>}
                        {ponto.saida          && <span>Saída {fmtHora(ponto.saida)}</span>}
                      </div>

                      {/* Localização */}
                      {ponto.endereco && (
                        <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                          <MapPin size={11} />
                          <span className="truncate">{ponto.endereco}</span>
                        </div>
                      )}
                    </div>

                    {/* Métricas */}
                    <div className="shrink-0 text-right space-y-1">
                      <p className="text-sm font-semibold text-gray-900 font-mono">{fmtHoras(horas)}</p>
                      {saldo.horasPrevistas > 0 && (
                        <p className={`text-xs font-mono font-semibold ${saldo.saldo >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                          {fmtSaldo(saldo.saldo)}
                        </p>
                      )}
                      {saldo.atraso > 0 && (
                        <p className="text-xs text-amber-600">
                          Atraso {fmtHoras(saldo.atraso)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Registros adicionais */}
                  {ads.length > 0 && (
                    <div className="ml-12 pl-3 border-l-2 border-blue-200 space-y-2">
                      <p className="text-xs font-medium text-blue-600">
                        +{ads.length} registro{ads.length > 1 ? 's' : ''} adicional{ads.length > 1 ? 'is' : ''}
                      </p>
                      {ads.map((a) => (
                        <div key={a.id} className="text-xs text-gray-600 space-y-0.5">
                          <p className="font-semibold text-gray-800">{fmtHora(a.registrado_em)}</p>
                          <p className="italic">{a.observacao}</p>
                          {a.endereco && (
                            <p className="flex items-center gap-1 text-gray-400">
                              <MapPin size={10} />
                              {a.endereco}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {pontos.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
          <p className="text-sm text-gray-500">Nenhum registro de ponto hoje.</p>
        </div>
      )}

      {/* ── Ocorrências pendentes ───────────────────────────── */}
      {ocorrencias.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Ocorrências Pendentes ({ocorrencias.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {ocorrencias.map((ponto) => (
              <OcorrenciaCard key={ponto.id} ponto={ponto} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Sub-componentes ───────────────────────────────────────────

function DashCard({ icon, label, value, bg, textColor }: {
  icon: React.ReactNode
  label: string
  value: string
  bg: string
  textColor: string
}) {
  return (
    <div className={`rounded-xl border p-3 ${bg}`}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <p className="text-xs text-gray-500 font-medium">{label}</p>
      </div>
      <p className={`text-xl font-bold font-mono ${textColor}`}>{value}</p>
    </div>
  )
}

function StatusGroup({
  cor, emoji, label, pontos,
}: {
  cor: 'green' | 'amber' | 'gray'
  emoji: string
  label: string
  pontos: Awaited<ReturnType<typeof getPontosEquipeHoje>>
}) {
  const bg   = cor === 'green' ? 'bg-green-50 border-green-200' : cor === 'amber' ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'
  const text = cor === 'green' ? 'text-green-800' : cor === 'amber' ? 'text-amber-800' : 'text-gray-700'

  return (
    <div className={`rounded-xl border p-4 ${bg}`}>
      <p className={`text-xs font-semibold uppercase tracking-wide mb-3 ${text}`}>
        {emoji} {label} ({pontos.length})
      </p>
      <div className="space-y-2">
        {pontos.length === 0 && <p className="text-xs text-gray-400">Nenhum</p>}
        {pontos.map((p) => (
          <div key={p.id}>
            <p className="text-sm font-medium text-gray-900">{p.usuario.nome}</p>
            <p className="text-xs text-gray-500">
              {p.entrada
                ? calcularStatusPresenca(p) === 'trabalhando'
                  ? `Desde ${fmtHora(p.entrada)}`
                  : calcularStatusPresenca(p) === 'almoco'
                  ? `Saiu ${fmtHora(p.saida_almoco)}`
                  : `Saiu ${fmtHora(p.saida)}`
                : 'Sem registro'}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatusDot({ status }: { status: 'trabalhando' | 'almoco' | 'fora' }) {
  if (status === 'trabalhando') return <span className="text-xs text-green-600 font-medium">● Ativo</span>
  if (status === 'almoco')      return <span className="text-xs text-amber-600 font-medium">● Almoço</span>
  return <span className="text-xs text-gray-400">● Fora</span>
}
