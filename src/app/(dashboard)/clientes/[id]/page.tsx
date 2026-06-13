import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getCliente } from '@/features/clientes/services/clientes.service'
import { ClienteForm } from '@/features/clientes/components/ClienteForm'
import type { ClienteComEnderecos } from '@/features/clientes/types'
import { EnderecoSection } from './EnderecoSection'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ClienteDetalhePage({ params }: Props) {
  const { id } = await params
  const { data, error } = await getCliente(id)

  if (error || !data) notFound()

  const cliente = data as unknown as ClienteComEnderecos

  return (
    <div className="p-8 max-w-2xl space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para clientes
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{cliente.nome}</h1>
            <p className="text-sm text-gray-600 mt-1">
              {cliente.tipo === 'pessoa_fisica' ? 'Pessoa Física' : 'Pessoa Jurídica'}
              {cliente.cpf_cnpj && ` · ${cliente.cpf_cnpj}`}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              cliente.ativo
                ? 'bg-green-50 text-green-700'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {cliente.ativo ? 'Ativo' : 'Inativo'}
          </span>
        </div>
      </div>

      {/* Edit Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Dados do cliente</h2>
        <ClienteForm cliente={cliente} />
      </div>

      {/* Endereços */}
      <EnderecoSection clienteId={id} enderecos={cliente.enderecos ?? []} />
    </div>
  )
}
