import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { LancamentoForm } from '@/features/financeiro/components/LancamentoForm'
import type { LancamentoTipo } from '@/features/financeiro/types'

interface Props {
  searchParams: Promise<{ tipo?: string }>
}

async function getClientesAtivos() {
  const supabase = await createClient()
  const { data } = await supabase.from('clientes').select('id, nome').eq('ativo', true).order('nome')
  return data ?? []
}

export default async function NovoLancamentoPage({ searchParams }: Props) {
  const { tipo: tipoRaw } = await searchParams
  const tipo = (['receita','despesa'].includes(tipoRaw ?? '') ? tipoRaw : 'receita') as LancamentoTipo
  const clientes = await getClientesAtivos()

  const titulo = tipo === 'receita' ? 'Nova receita' : 'Nova despesa'
  const backTab = tipo === 'receita' ? 'receber' : 'pagar'

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link href={`/financeiro?tab=${backTab}`}
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para financeiro
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{titulo}</h1>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <LancamentoForm clientes={clientes} defaultTipo={tipo} />
      </div>
    </div>
  )
}
