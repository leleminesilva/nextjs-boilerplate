'use client'

import { useActionState, useState } from 'react'
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { salvarJornada } from '../actions/jornada.actions'
import { DIA_SEMANA_LABEL, type JornadaDia } from '../types'

const DEFAULT_JORNADA: JornadaDia[] = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
  dia_semana: d,
  ativo:      d >= 1 && d <= 5,
  entrada_1:  d >= 1 && d <= 4 ? '07:30' : d === 5 ? '07:30' : null,
  saida_1:    d >= 1 && d <= 4 ? '12:00' : d === 5 ? '12:00' : null,
  entrada_2:  d >= 1 && d <= 4 ? '13:30' : d === 5 ? '13:30' : null,
  saida_2:    d >= 1 && d <= 4 ? '18:00' : d === 5 ? '17:00' : null,
}))

function mergeJornada(saved: JornadaDia[]): JornadaDia[] {
  return DEFAULT_JORNADA.map((def) => {
    const found = saved.find((s) => s.dia_semana === def.dia_semana)
    return found ?? def
  })
}

interface Props {
  jornada: JornadaDia[]
}

export function JornadaForm({ jornada }: Props) {
  const merged = mergeJornada(jornada)
  const [dias, setDias] = useState<JornadaDia[]>(merged)
  const [submitted, setSubmitted] = useState(false)
  const [state, formAction, isPending] = useActionState<{ error?: string } | null, FormData>(salvarJornada, null)

  function update(idx: number, field: keyof JornadaDia, value: string | boolean) {
    setDias((prev) => prev.map((d, i) => i === idx ? { ...d, [field]: value } : d))
  }

  return (
    <form action={formAction} className="space-y-4">
      {dias.map((dia, idx) => (
        <div
          key={dia.dia_semana}
          className={`rounded-xl border p-4 transition-colors ${
            dia.ativo ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                name={`ativo_${dia.dia_semana}`}
                checked={dia.ativo}
                onChange={(e) => update(idx, 'ativo', e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className={`text-sm font-semibold ${dia.ativo ? 'text-gray-900' : 'text-gray-400'}`}>
                {DIA_SEMANA_LABEL[dia.dia_semana]}
              </span>
            </label>
            {dia.ativo && dia.entrada_1 && dia.saida_1 && dia.entrada_2 && dia.saida_2 && (
              <span className="text-xs text-gray-500">
                {dia.entrada_1}–{dia.saida_1} / {dia.entrada_2}–{dia.saida_2}
              </span>
            )}
          </div>

          {dia.ativo && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Entrada 1</label>
                <input
                  type="time"
                  name={`entrada_1_${dia.dia_semana}`}
                  value={dia.entrada_1 ?? ''}
                  onChange={(e) => update(idx, 'entrada_1', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Saída almoço</label>
                <input
                  type="time"
                  name={`saida_1_${dia.dia_semana}`}
                  value={dia.saida_1 ?? ''}
                  onChange={(e) => update(idx, 'saida_1', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Retorno almoço</label>
                <input
                  type="time"
                  name={`entrada_2_${dia.dia_semana}`}
                  value={dia.entrada_2 ?? ''}
                  onChange={(e) => update(idx, 'entrada_2', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Saída final</label>
                <input
                  type="time"
                  name={`saida_2_${dia.dia_semana}`}
                  value={dia.saida_2 ?? ''}
                  onChange={(e) => update(idx, 'saida_2', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </div>
      ))}

      {state && 'error' in state && state.error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          <AlertCircle size={16} />
          {state.error}
        </div>
      )}

      {submitted && state === null && !isPending && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle size={16} />
          Jornada salva com sucesso!
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        onClick={() => setSubmitted(true)}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isPending && <Loader2 size={15} className="animate-spin" />}
        {isPending ? 'Salvando...' : 'Salvar Jornada'}
      </button>
    </form>
  )
}
