import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { CompromissoForm } from '@/features/agenda/components/CompromissoForm'

async function getClientesAtivos() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('clientes')
    .select('id, nome')
    .eq('ativo', true)
    .order('nome')
  return data ?? []
}

export default async function NovoCompromissoPage() {
  const clientes = await getClientesAtivos()

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link href="/agenda"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4">
          <ChevronLeft size={16} />
          Voltar para agenda
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Novo compromisso</h1>
        <p className="text-sm text-gray-500 mt-1">Agende uma visita, medição ou instalação.</p>
      </div>

      {clientes.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Nenhum cliente ativo.{' '}
          <Link href="/clientes/novo" className="font-medium underline">Cadastre um cliente</Link>{' '}
          antes de criar um compromisso.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <CompromissoForm clientes={clientes} />
        </div>
      )}
    </div>
  )
}
