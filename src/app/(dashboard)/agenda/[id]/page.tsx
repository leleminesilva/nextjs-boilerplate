import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCompromisso } from '@/features/agenda/services/agenda.service'
import { CompromissoForm } from '@/features/agenda/components/CompromissoForm'
import type { CompromissoRow, CompromissoStatus } from '@/features/agenda/types'
import { STATUS_LABEL, STATUS_COLOR } from '@/features/agenda/types'

interface Props {
  params: Promise<{ id: string }>
}

async function getClientesAtivos() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('clientes')
    .select('id, nome')
    .eq('ativo', true)
    .order('nome')
  return data ?? []
}

function formatDataHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

export default async function CompromissoDetalhePage({ params }: Props) {
  const { id } = await params
  const [{ data, error }, clientes] = await Promise.all([
    getCompromisso(id),
    getClientesAtivos(),
  ])

  if (error || !data) notFound()

  const compromisso = data as CompromissoRow & { cliente: { id: string; nome: string } }
  const status      = compromisso.status as CompromissoStatus

  return (
    <div className="p-8 max-w-2xl space-y-8">
      <div>
        <Link href="/agenda"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para agenda
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{compromisso.titulo}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{compromisso.cliente.nome}</p>
            <p className="text-sm text-gray-400 mt-0.5 capitalize">
              {formatDataHora(compromisso.data_hora)}
            </p>
          </div>
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLOR[status]}`}>
            {STATUS_LABEL[status]}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Editar compromisso</h2>
        <CompromissoForm clientes={clientes} compromisso={compromisso} />
      </div>
    </div>
  )
}
