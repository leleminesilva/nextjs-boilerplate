'use client'

import { useActionState, useEffect, useState } from 'react'
import {
  LogIn, Coffee, ArrowLeft, LogOut,
  MapPin, Loader2, CheckCircle, AlertCircle,
  Clock, Plus, ShieldAlert, RefreshCw, AlertTriangle,
} from 'lucide-react'
import { registrarPonto, registrarAdicional } from '../actions'
import type {
  ActionResult, CampoRegistro,
  JornadaDia, PontoRow, RegistroAdicionalRow,
} from '../types'
import {
  CAMPO_LABEL,
  calcularHorasTrabalhadas, calcularSaldo, calcularStatusPresenca,
  fmtHora, fmtHoras, fmtSaldo, proximoCampo, timeToMinutos,
} from '../types'

// ── Ícones por campo ──────────────────────────────────────────
const CAMPO_ICON: Record<CampoRegistro, React.ReactNode> = {
  entrada:        <LogIn  size={16} />,
  saida_almoco:   <Coffee size={16} />,
  retorno_almoco: <ArrowLeft size={16} />,
  saida:          <LogOut size={16} />,
}
const CAMPO_COLOR: Record<CampoRegistro, string> = {
  entrada:        'bg-green-600 hover:bg-green-700',
  saida_almoco:   'bg-amber-500 hover:bg-amber-600',
  retorno_almoco: 'bg-blue-600 hover:bg-blue-700',
  saida:          'bg-red-600 hover:bg-red-700',
}

// ── GPS ───────────────────────────────────────────────────────
type GpsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'denied' }
  | { status: 'error'; msg: string }
  | { status: 'ok'; lat: number; lng: number; endereco: string; precisao: number }

// ── Props ─────────────────────────────────────────────────────
export interface BancoDeHorasResumo {
  hoje: number
  semana: number
  mes: number
  acumulado: number
}

interface Props {
  ponto: PontoRow | null
  registrosAdicionais: RegistroAdicionalRow[]
  jornada?: JornadaDia | null
  banco?: BancoDeHorasResumo | null
}

// ── Helpers ───────────────────────────────────────────────────
function getNavegador(): string {
  if (typeof window === 'undefined') return ''
  const ua = navigator.userAgent
  if (ua.includes('SamsungBrowser')) return 'Samsung Browser'
  if (ua.includes('OPR') || ua.includes('Opera')) return 'Opera'
  if (ua.includes('Edg')) return 'Edge'
  if (ua.includes('Firefox')) return 'Firefox'
  if (ua.includes('Chrome')) return 'Chrome'
  if (ua.includes('Safari')) return 'Safari'
  return 'Outro'
}

function getDispositivo(): string {
  if (typeof window === 'undefined') return ''
  const ua = navigator.userAgent
  const match = ua.match(/Android\s([\d.]+)/)
  if (match) return `Android ${match[1]}`
  if (/iPhone/.test(ua)) return 'iPhone'
  if (/iPad/.test(ua))   return 'iPad'
  if (/Windows/.test(ua)) return 'Windows'
  if (/Mac OS/.test(ua))  return 'macOS'
  if (/Linux/.test(ua))   return 'Linux'
  return 'Outro'
}

function minutosAtraso(jornada: JornadaDia | null | undefined): number {
  if (!jornada?.ativo || !jornada.entrada_1) return 0
  const agora = new Date()
  const agoraMin = agora.getHours() * 60 + agora.getMinutes()
  const prevMin  = timeToMinutos(jornada.entrada_1)
  return Math.max(0, agoraMin - prevMin)
}

// ── Componente principal ──────────────────────────────────────
export function RegistroPontoCard({ ponto, registrosAdicionais, jornada, banco }: Props) {
  const proximo = proximoCampo(ponto)

  const [stateMain, formActionMain, isPendingMain] = useActionState<ActionResult, FormData>(registrarPonto, null)
  const [stateAdic, formActionAdic, isPendingAdic] = useActionState<ActionResult, FormData>(registrarAdicional, null)

  const [gps, setGps]           = useState<GpsState>({ status: 'idle' })
  const [gpsAdic, setGpsAdic]   = useState<GpsState>({ status: 'idle' })
  const [observacao, setObservacao] = useState('')
  const [obsAdic, setObsAdic]   = useState('')
  const [showAdicional, setShowAdicional] = useState(false)
  const [agora, setAgora]       = useState(new Date())
  const [submitted, setSubmitted] = useState(false)

  const atrasoMin = proximo === 'entrada' ? minutosAtraso(jornada) : 0
  const precisaJustificativa = atrasoMin > 15

  // Relógio em tempo real
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Auto-GPS ao montar
  useEffect(() => { solicitarGPS(setGps) }, [])

  useEffect(() => {
    if (stateMain && 'success' in stateMain) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setObservacao('')
      setSubmitted(false)
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [stateMain])

  useEffect(() => {
    if (stateAdic && 'success' in stateAdic) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setShowAdicional(false)
      setObsAdic('')
      setGpsAdic({ status: 'idle' })
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [stateAdic])

  const status          = calcularStatusPresenca(ponto)
  const horasTrabalhadas = ponto ? calcularHorasTrabalhadas(ponto) : 0
  const saldo           = ponto ? calcularSaldo(ponto, jornada ?? null) : null

  const horaFmt = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const dataFmt = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })

  return (
    <div className="space-y-4 max-w-xl">

      {/* ── Card principal: status + relógio ─────────────────── */}
      <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">

        {/* Header colorido por status */}
        <div className={`px-5 py-4 flex items-center justify-between ${
          status === 'trabalhando' ? 'bg-green-600'
          : status === 'almoco'   ? 'bg-amber-500'
          :                         'bg-gray-700'
        }`}>
          <div>
            <p className="text-white/70 text-xs capitalize">{dataFmt}</p>
            <p className="text-white font-semibold text-sm mt-0.5">
              {status === 'trabalhando' ? '🟢 Trabalhando'
               : status === 'almoco'   ? '🟡 Em almoço'
               :                        '🔴 Fora do expediente'}
            </p>
          </div>
          <p className="text-white text-3xl font-mono font-light tracking-tight">
            {horaFmt}
          </p>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Jornada prevista */}
          {jornada?.ativo && jornada.entrada_1 && jornada.saida_2 && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock size={13} className="text-gray-400" />
              <span>Jornada prevista:</span>
              <span className="font-semibold text-gray-700">
                {jornada.entrada_1}
                {jornada.saida_1 ? ` – ${jornada.saida_1}` : ''}
                {jornada.entrada_2 ? ` / ${jornada.entrada_2}` : ''}
                {jornada.saida_2 ? ` – ${jornada.saida_2}` : ''}
              </span>
            </div>
          )}

          {/* Grid de registros */}
          <div className="grid grid-cols-4 gap-2">
            <TimeCell label="Entrada"    value={fmtHora(ponto?.entrada       ?? null)} done={!!ponto?.entrada} />
            <TimeCell label="Almoço"     value={fmtHora(ponto?.saida_almoco  ?? null)} done={!!ponto?.saida_almoco} />
            <TimeCell label="Retorno"    value={fmtHora(ponto?.retorno_almoco ?? null)} done={!!ponto?.retorno_almoco} />
            <TimeCell label="Saída"      value={fmtHora(ponto?.saida         ?? null)} done={!!ponto?.saida} />
          </div>

          {/* Métricas de horas */}
          {ponto?.entrada && (
            <div className="grid grid-cols-3 gap-2">
              <MetricBox label="Trabalhado" value={fmtHoras(horasTrabalhadas)} variant="neutral" />
              {saldo && saldo.horasPrevistas > 0 ? (
                <>
                  <MetricBox
                    label={saldo.saldo >= 0 ? 'Saldo' : 'Déficit'}
                    value={fmtSaldo(saldo.saldo)}
                    variant={saldo.saldo > 0 ? 'positive' : saldo.saldo < 0 ? 'negative' : 'neutral'}
                  />
                  <MetricBox
                    label="Atraso"
                    value={saldo.atraso > 0 ? fmtHoras(saldo.atraso) : '—'}
                    variant={saldo.atraso > 0 ? 'negative' : 'neutral'}
                  />
                </>
              ) : (
                <MetricBox label="Previsto" value={saldo ? fmtHoras(saldo.horasPrevistas) : '--:--'} variant="neutral" />
              )}
            </div>
          )}

          {/* Localização do último registro */}
          {ponto?.endereco && (
            <div className="flex items-start gap-1.5 text-xs text-gray-400">
              <MapPin size={12} className="mt-0.5 shrink-0" />
              <span>{ponto.endereco}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Banco de horas ───────────────────────────────────── */}
      {banco && (
        <div className="rounded-xl border border-gray-200 bg-white px-5 py-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Banco de Horas
          </p>
          <div className="grid grid-cols-4 gap-3">
            <BancoBox label="Hoje"    valor={banco.hoje}      />
            <BancoBox label="Semana"  valor={banco.semana}    />
            <BancoBox label="Mês"     valor={banco.mes}       />
            <BancoBox label="Acumulado" valor={banco.acumulado} />
          </div>
        </div>
      )}

      {/* ── GPS ──────────────────────────────────────────────── */}
      <GpsBlock gps={gps} onRetry={() => solicitarGPS(setGps)} />

      {/* ── Formulário de registro principal ─────────────────── */}
      {proximo && gps.status === 'ok' && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg text-white ${CAMPO_COLOR[proximo].split(' ')[0]}`}>
              {CAMPO_ICON[proximo]}
            </div>
            <h3 className="text-sm font-semibold text-gray-900">
              Registrar {CAMPO_LABEL[proximo]}
            </h3>
          </div>

          <form action={formActionMain} className="space-y-4">
            <input type="hidden" name="campo"       value={proximo} />
            <input type="hidden" name="latitude"    value={gps.lat} />
            <input type="hidden" name="longitude"   value={gps.lng} />
            <input type="hidden" name="endereco"    value={gps.endereco} />
            <input type="hidden" name="precisao"    value={gps.precisao} />
            <input type="hidden" name="navegador"   value={getNavegador()} />
            <input type="hidden" name="dispositivo" value={getDispositivo()} />

            {/* Local capturado */}
            <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-xs text-green-800">
              <MapPin size={13} className="mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{gps.endereco}</p>
                <p className="text-green-600 mt-0.5">
                  {gps.lat.toFixed(6)}, {gps.lng.toFixed(6)}
                  {gps.precisao <= 50 && <span className="ml-2 text-green-500">±{Math.round(gps.precisao)}m</span>}
                  {gps.precisao > 50  && <span className="ml-2 text-amber-600">±{Math.round(gps.precisao)}m (baixa precisão)</span>}
                </p>
              </div>
            </div>

            {/* Aviso de atraso + justificativa obrigatória */}
            {precisaJustificativa && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Atraso detectado: {atrasoMin} minutos</p>
                  <p className="text-amber-700 mt-0.5">
                    Entrada prevista {jornada?.entrada_1}. Informe o motivo abaixo.
                  </p>
                </div>
              </div>
            )}

            {/* Observação */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                {precisaJustificativa
                  ? <>Motivo do atraso <span className="text-red-500">*</span></>
                  : <>Observação <span className="text-gray-400 font-normal">(opcional)</span></>
                }
              </label>
              <textarea
                name="observacao"
                rows={2}
                required={precisaJustificativa}
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder={
                  precisaJustificativa
                    ? 'Ex.: Trânsito na BR-101, consulta médica...'
                    : 'Ex.: Atendimento externo, retorno para obra...'
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              {observacao && !precisaJustificativa && (
                <p className="mt-1 text-xs text-amber-600">
                  Observação será enviada para análise administrativa.
                </p>
              )}
            </div>

            {stateMain && 'error' in stateMain && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                <AlertCircle size={14} />
                {stateMain.error}
              </div>
            )}
            {submitted && stateMain && 'success' in stateMain && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
                <CheckCircle size={14} />
                {CAMPO_LABEL[proximo]} registrada com sucesso!
              </div>
            )}

            <button
              type="submit"
              disabled={isPendingMain || (precisaJustificativa && !observacao.trim())}
              onClick={() => setSubmitted(true)}
              className={`flex items-center gap-2 w-full justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 ${CAMPO_COLOR[proximo]}`}
            >
              {isPendingMain ? <Loader2 size={16} className="animate-spin" /> : CAMPO_ICON[proximo]}
              {isPendingMain ? 'Registrando...' : `Registrar ${CAMPO_LABEL[proximo]}`}
            </button>
          </form>
        </div>
      )}

      {/* Registro aguardando GPS */}
      {proximo && gps.status === 'loading' && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 flex items-center justify-center gap-3 text-sm text-gray-400">
          <Loader2 size={16} className="animate-spin" />
          Aguardando localização…
        </div>
      )}

      {/* ── Dia concluído ─────────────────────────────────────── */}
      {!proximo && ponto && (
        <div className="space-y-4">
          <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center">
            <CheckCircle size={24} className="text-green-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-green-800">Expediente encerrado</p>
            <p className="text-xs text-green-600 mt-1">
              Total trabalhado: <strong>{fmtHoras(calcularHorasTrabalhadas(ponto))}</strong>
            </p>
          </div>

          {/* Registros adicionais */}
          {registrosAdicionais.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Registros adicionais ({registrosAdicionais.length})
              </p>
              {registrosAdicionais.map((r) => (
                <div key={r.id} className="border-l-2 border-blue-300 pl-3 space-y-0.5">
                  <p className="text-xs font-semibold text-gray-700">{fmtHora(r.registrado_em)}</p>
                  <p className="text-xs text-gray-600 italic">{r.observacao}</p>
                  {r.endereco && (
                    <p className="flex items-start gap-1 text-xs text-gray-400">
                      <MapPin size={11} className="mt-0.5 shrink-0" />
                      {r.endereco}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Botão novo registro */}
          {!showAdicional && (
            <button
              onClick={() => { setShowAdicional(true); solicitarGPS(setGpsAdic) }}
              className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-blue-400 px-4 py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <Plus size={16} />
              Novo Registro Adicional
            </button>
          )}

          {/* Formulário adicional */}
          {showAdicional && (
            <div className="rounded-xl border border-blue-200 bg-white p-5 space-y-4">
              <h3 className="text-sm font-semibold text-gray-900">Novo Registro Adicional</h3>
              <GpsBlock gps={gpsAdic} onRetry={() => solicitarGPS(setGpsAdic)} />

              {gpsAdic.status === 'ok' && (
                <form action={formActionAdic} className="space-y-4">
                  <input type="hidden" name="ponto_id"  value={ponto.id} />
                  <input type="hidden" name="latitude"  value={gpsAdic.lat} />
                  <input type="hidden" name="longitude" value={gpsAdic.lng} />
                  <input type="hidden" name="endereco"  value={gpsAdic.endereco} />

                  <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-xs text-green-800">
                    <MapPin size={13} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium">{gpsAdic.endereco}</p>
                      <p className="text-green-600 mt-0.5">
                        {gpsAdic.lat.toFixed(6)}, {gpsAdic.lng.toFixed(6)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Finalidade <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="observacao"
                      rows={3}
                      required
                      value={obsAdic}
                      onChange={(e) => setObsAdic(e.target.value)}
                      placeholder="Ex.: Hora extra, atendimento emergencial, retorno à empresa..."
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>

                  {stateAdic && 'error' in stateAdic && (
                    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                      <AlertCircle size={14} />
                      {stateAdic.error}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAdicional(false)}
                      className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isPendingAdic || !obsAdic.trim()}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isPendingAdic ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                      {isPendingAdic ? 'Salvando...' : 'Salvar Registro'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Sub-componentes ───────────────────────────────────────────

function TimeCell({ label, value, done }: { label: string; value: string; done: boolean }) {
  return (
    <div className={`rounded-lg px-2.5 py-2 text-center ${done ? 'bg-gray-50' : 'bg-gray-50/50'}`}>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className={`text-sm font-semibold font-mono ${done ? 'text-gray-900' : 'text-gray-300'}`}>
        {value}
      </p>
    </div>
  )
}

function MetricBox({ label, value, variant }: {
  label: string
  value: string
  variant: 'positive' | 'negative' | 'neutral'
}) {
  const colors = {
    positive: 'bg-blue-50 text-blue-700',
    negative: 'bg-red-50 text-red-700',
    neutral:  'bg-gray-50 text-gray-700',
  }
  return (
    <div className={`rounded-lg px-3 py-2 ${colors[variant]}`}>
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="text-sm font-semibold font-mono">{value}</p>
    </div>
  )
}

function BancoBox({ label, valor }: { label: string; valor: number }) {
  const h   = Math.floor(Math.abs(valor))
  const m   = Math.round((Math.abs(valor) - h) * 60)
  const str = `${valor >= 0 ? '+' : '-'}${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
  return (
    <div className="text-center">
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className={`text-sm font-semibold font-mono ${valor >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
        {str}
      </p>
    </div>
  )
}

function GpsBlock({ gps, onRetry }: { gps: GpsState; onRetry: () => void }) {
  if (gps.status === 'ok' || gps.status === 'idle') return null

  if (gps.status === 'loading') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
        <Loader2 size={16} className="animate-spin text-blue-500 shrink-0" />
        <p className="text-sm text-gray-600">Obtendo localização…</p>
      </div>
    )
  }

  if (gps.status === 'denied') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldAlert size={18} className="text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Localização obrigatória</p>
            <p className="text-xs text-amber-700 mt-1">
              Para registrar seu ponto é obrigatório compartilhar sua localização.
            </p>
          </div>
        </div>
        <button
          onClick={onRetry}
          className="flex items-center gap-2 w-full justify-center rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 transition-colors"
        >
          <MapPin size={14} />
          Permitir Localização
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <AlertCircle size={18} className="text-red-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-red-800">Erro ao obter localização</p>
          <p className="text-xs text-red-600 mt-1">{gps.msg}</p>
        </div>
      </div>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 w-full justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
      >
        <RefreshCw size={14} />
        Tentar novamente
      </button>
    </div>
  )
}

// ── GPS helpers ───────────────────────────────────────────────

async function resolverEndereco(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=pt-BR`
    )
    if (!res.ok) return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
    const json = await res.json()
    const r = json.address ?? {}
    const partes = [
      r.road ?? r.pedestrian ?? r.footway,
      r.house_number,
      r.suburb ?? r.neighbourhood ?? r.quarter,
      r.city ?? r.town ?? r.village,
      r.state,
    ].filter(Boolean)
    return partes.length > 0 ? partes.join(', ') : `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  } catch {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  }
}

function solicitarGPS(setGps: (g: GpsState) => void) {
  if (!navigator.geolocation) {
    setGps({ status: 'error', msg: 'Geolocalização não suportada neste dispositivo.' })
    return
  }
  setGps({ status: 'loading' })
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat      = pos.coords.latitude
      const lng      = pos.coords.longitude
      const precisao = pos.coords.accuracy
      const endereco = await resolverEndereco(lat, lng)
      setGps({ status: 'ok', lat, lng, endereco, precisao })
    },
    (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        setGps({ status: 'denied' })
      } else {
        setGps({ status: 'error', msg: 'Não foi possível obter localização. Verifique as configurações do dispositivo.' })
      }
    },
    { enableHighAccuracy: true, timeout: 15000 }
  )
}
