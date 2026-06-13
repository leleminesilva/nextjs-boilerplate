import type { EspelhoLinha, ResumoPorUsuario } from '../utils/relatorio.utils'
import { fmtMin, fmtDataAbrev } from '../utils/relatorio.utils'

// ── SVG Chart helpers ─────────────────────────────────────────────────────────

interface BarItem { label: string; value: number; color?: string }

function SVGBarChart({
  data, max, height = 160, label, subLabel, showValue = true,
}: {
  data: BarItem[]
  max: number
  height?: number
  label: string
  subLabel?: string
  showValue?: boolean
}) {
  const W = 800
  const CHART_H = height - 28
  const COUNT = data.length
  if (COUNT === 0) return null
  const BAR_W = Math.max(4, Math.floor((W - 8) / COUNT) - 2)

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs font-semibold text-gray-700 mb-0.5">{label}</p>
      {subLabel && <p className="text-xs text-gray-400 mb-2">{subLabel}</p>}
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" aria-label={label}>
        {/* Baseline */}
        <line x1={0} y1={CHART_H} x2={W} y2={CHART_H} stroke="#E5E7EB" strokeWidth={1} />
        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} y1={CHART_H - f * CHART_H} x2={W} y2={CHART_H - f * CHART_H}
            stroke="#F3F4F6" strokeWidth={0.5} strokeDasharray="4,4" />
        ))}
        {data.map((d, i) => {
          const x = i * (BAR_W + 2) + 1
          const barH = max > 0 ? Math.round((d.value / max) * (CHART_H - 4)) : 0
          const y = CHART_H - barH
          const color = d.color ?? '#3B82F6'
          const labelEvery = COUNT > 30 ? 7 : COUNT > 15 ? 3 : 1
          const showLabel = i % labelEvery === 0
          return (
            <g key={`${d.label}-${i}`}>
              {barH > 0 && (
                <rect x={x} y={y} width={BAR_W} height={barH} fill={color} rx={2} />
              )}
              {barH === 0 && (
                <rect x={x} y={CHART_H - 2} width={BAR_W} height={2} fill="#E5E7EB" rx={1} />
              )}
              {showValue && barH > 16 && d.value > 0 && (
                <text x={x + BAR_W / 2} y={y + 11} textAnchor="middle" fontSize={7} fill="white" fontWeight="600">
                  {fmtMin(d.value)}
                </text>
              )}
              {showLabel && (
                <text x={x + BAR_W / 2} y={height - 4} textAnchor="middle" fontSize={8} fill="#9CA3AF">
                  {d.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function SVGLineChart({
  data, label, subLabel,
}: {
  data: { label: string; value: number }[]
  label: string
  subLabel?: string
}) {
  const W = 800
  const H = 160
  const CHART_H = H - 28

  if (data.length < 2) return null

  const values = data.map((d) => d.value)
  const minV = Math.min(...values, 0)
  const maxV = Math.max(...values, 0)
  const range = maxV - minV || 1

  const toY = (v: number) =>
    Math.round(CHART_H - ((v - minV) / range) * (CHART_H - 8) - 4)
  const xStep = (W - 16) / (data.length - 1)
  const toX = (i: number) => Math.round(8 + i * xStep)
  const zeroY = toY(0)

  const points = data.map((d, i) => `${toX(i)},${toY(d.value)}`).join(' ')

  const labelEvery = data.length > 30 ? 7 : data.length > 15 ? 3 : 1

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs font-semibold text-gray-700 mb-0.5">{label}</p>
      {subLabel && <p className="text-xs text-gray-400 mb-2">{subLabel}</p>}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-label={label}>
        {/* Grid */}
        <line x1={0} y1={zeroY} x2={W} y2={zeroY} stroke="#E5E7EB" strokeWidth={1} strokeDasharray="4,4" />
        {/* Fill area positiva */}
        <polygon
          points={`${toX(0)},${zeroY} ${data.map((d, i) => `${toX(i)},${Math.min(toY(d.value), zeroY)}`).join(' ')} ${toX(data.length - 1)},${zeroY}`}
          fill="#3B82F6"
          fillOpacity={0.08}
        />
        {/* Fill area negativa */}
        <polygon
          points={`${toX(0)},${zeroY} ${data.map((d, i) => `${toX(i)},${Math.max(toY(d.value), zeroY)}`).join(' ')} ${toX(data.length - 1)},${zeroY}`}
          fill="#EF4444"
          fillOpacity={0.08}
        />
        {/* Line */}
        <polyline points={points} fill="none" stroke="#3B82F6" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {/* Points + labels */}
        {data.map((d, i) => {
          const cx = toX(i)
          const cy = toY(d.value)
          const showLabel = i % labelEvery === 0
          return (
            <g key={`${d.label}-${i}`}>
              <circle cx={cx} cy={cy} r={2.5} fill={d.value >= 0 ? '#3B82F6' : '#EF4444'} />
              {showLabel && (
                <text x={cx} y={H - 4} textAnchor="middle" fontSize={8} fill="#9CA3AF">
                  {d.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function SVGHBarChart({
  data, max, label, subLabel,
}: {
  data: { label: string; value: number; color?: string }[]
  max: number
  label: string
  subLabel?: string
}) {
  const BAR_H = 18
  const GAP = 6
  const HEIGHT = data.length * (BAR_H + GAP) + 4
  const LABEL_W = 130
  const W = 700
  const BAR_MAX_W = W - LABEL_W - 60

  if (data.length === 0) return null

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs font-semibold text-gray-700 mb-0.5">{label}</p>
      {subLabel && <p className="text-xs text-gray-400 mb-2">{subLabel}</p>}
      <svg viewBox={`0 0 ${W} ${HEIGHT}`} className="w-full" aria-label={label}>
        {data.map((d, i) => {
          const y = i * (BAR_H + GAP)
          const barW = max > 0 ? Math.round((d.value / max) * BAR_MAX_W) : 0
          const color = d.color ?? '#3B82F6'
          const truncLabel = d.label.length > 16 ? d.label.slice(0, 15) + '…' : d.label
          return (
            <g key={`${d.label}-${i}`}>
              <text x={LABEL_W - 6} y={y + BAR_H - 5} textAnchor="end" fontSize={8} fill="#374151">
                {truncLabel}
              </text>
              <rect x={LABEL_W} y={y + 2} width={Math.max(barW, 2)} height={BAR_H - 4} fill={color} rx={2} />
              <text x={LABEL_W + barW + 5} y={y + BAR_H - 5} textAnchor="start" fontSize={8} fill="#6B7280">
                {d.value > 0 ? fmtMin(d.value) : '—'}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ── GraficosEspelho ───────────────────────────────────────────────────────────

export function GraficosEspelho({ linhas }: { linhas: EspelhoLinha[] }) {
  const trabalhadasData = linhas.map((l) => ({
    label: fmtDataAbrev(l.data),
    value: l.horasTrabalhadasMin,
    color: l.fimDeSemana ? '#E5E7EB'
      : l.extrasMin > 0 ? '#3B82F6'
      : l.atrasoMin > 0 ? '#F59E0B'
      : l.diaUtil && !l.presente ? '#FCA5A5'
      : '#10B981',
  }))

  const maxTrabalhadas = Math.max(...trabalhadasData.map((d) => d.value), 1)

  // Banco acumulado via reduce (sem mutation)
  const bancoData = linhas.reduce<{ label: string; value: number }[]>((acc, l) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].value : 0
    const next = (l.diaUtil || l.presente) ? prev + l.saldoMin : prev
    return [...acc, { label: fmtDataAbrev(l.data), value: next }]
  }, [])

  // Atrasos por dia (só os que têm atraso)
  const atrasosData = linhas
    .filter((l) => l.atrasoMin > 0)
    .map((l) => ({
      label: fmtDataAbrev(l.data),
      value: l.atrasoMin,
      color: '#F59E0B',
    }))

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-800 mb-1">Análise Gráfica</h3>
        <p className="text-xs text-gray-400 mb-3">
          Azul = Extra · Amarelo = Atraso · Verde = Normal · Rosa = Falta · Cinza = FDS
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SVGBarChart
          data={trabalhadasData}
          max={maxTrabalhadas}
          label="Horas Trabalhadas por Dia"
          subLabel="Em minutos · colorido por status"
        />
        <SVGLineChart
          data={bancoData}
          label="Banco de Horas Acumulado"
          subLabel="Positivo = crédito · Negativo = débito"
        />
      </div>

      {atrasosData.length > 0 && (
        <SVGBarChart
          data={atrasosData}
          max={Math.max(...atrasosData.map((d) => d.value), 1)}
          label="Atrasos por Dia"
          subLabel={`${atrasosData.length} dia(s) com atraso no período`}
          height={130}
        />
      )}
    </div>
  )
}

// ── GraficosGerencial ─────────────────────────────────────────────────────────

export function GraficosGerencial({ resumoEquipe }: { resumoEquipe: ResumoPorUsuario[] }) {
  if (resumoEquipe.length === 0) return null

  const presencaData = resumoEquipe.map((r) => ({
    label: r.nome.split(' ')[0],
    value: r.diasTrabalhados,
    color: '#10B981',
  }))
  const maxPresenca = Math.max(...presencaData.map((d) => d.value), 1)

  const extrasData = resumoEquipe
    .filter((r) => r.extrasMin > 0)
    .sort((a, b) => b.extrasMin - a.extrasMin)
    .map((r) => ({
      label: r.nome.split(' ')[0],
      value: r.extrasMin,
      color: '#3B82F6',
    }))
  const maxExtras = Math.max(...extrasData.map((d) => d.value), 1)

  const atrasosData = resumoEquipe
    .filter((r) => r.totalAtrasoMin > 0)
    .sort((a, b) => b.totalAtrasoMin - a.totalAtrasoMin)
    .map((r) => ({
      label: r.nome.split(' ')[0],
      value: r.totalAtrasoMin,
      color: '#F59E0B',
    }))
  const maxAtrasos = Math.max(...atrasosData.map((d) => d.value), 1)

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-800">Análise Gráfica da Equipe</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SVGHBarChart
          data={presencaData}
          max={maxPresenca}
          label="Dias Trabalhados por Colaborador"
          subLabel="Quantidade de dias com registro de entrada"
        />
        {extrasData.length > 0 && (
          <SVGHBarChart
            data={extrasData}
            max={maxExtras}
            label="Horas Extras por Colaborador"
            subLabel="Total de horas acima da jornada"
          />
        )}
        {atrasosData.length > 0 && (
          <SVGHBarChart
            data={atrasosData}
            max={maxAtrasos}
            label="Atrasos por Colaborador"
            subLabel="Tempo total de atraso no período"
          />
        )}
      </div>
    </div>
  )
}
