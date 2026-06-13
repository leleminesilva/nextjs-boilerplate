import { Bell, CheckCircle2 } from 'lucide-react'
import { getPendencias } from '@/features/pendencias'
import { PendenciasSection } from '@/features/pendencias/components/PendenciasSection'
import {
  TIPO_PENDENCIA_LABEL,
  TIPO_PENDENCIA_COLOR,
  type TipoPendencia,
} from '@/features/pendencias/types'

function formatData(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export default async function PendenciasPage() {
  const [abertas, resolvidas] = await Promise.all([
    getPendencias({ resolvida: false }),
    getPendencias({ resolvida: true }),
  ])

  return (
    <div className="p-8 space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pendências</h1>
        <p className="text-sm text-gray-600 mt-1">Central de ações que precisam de atenção operacional</p>
      </div>

      {/* Abertas */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Em aberto ({abertas.length})
        </h2>
        <PendenciasSection pendencias={abertas} />
      </section>

      {/* Resolvidas */}
      {resolvidas.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-widest">
            Resolvidas ({resolvidas.length})
          </h2>
          <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
            {resolvidas.map((p, i) => {
              const tipo = p.tipo as TipoPendencia
              return (
                <div
                  key={p.id}
                  className={`flex items-start gap-4 p-4 ${i < resolvidas.length - 1 ? 'border-b border-gray-100' : ''} opacity-60`}
                >
                  <div className={`mt-0.5 flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${TIPO_PENDENCIA_COLOR[tipo]}`}>
                    {TIPO_PENDENCIA_LABEL[tipo]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 line-through">{p.titulo}</p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Resolvida em {p.resolvida_em ? formatData(p.resolvida_em) : '—'}
                    </p>
                  </div>
                  <CheckCircle2 size={16} className="flex-shrink-0 text-green-500 mt-0.5" />
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
