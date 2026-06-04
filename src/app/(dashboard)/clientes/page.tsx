import { Suspense } from 'react'
import { getClientes } from '@/features/clientes'
import { ClienteList } from '@/features/clientes'

interface Props {
  searchParams: Promise<{ search?: string; page?: string }>
}

export default async function ClientesPage({ searchParams }: Props) {
  const { search = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, parseInt(pageStr, 10) || 1)
  const pageSize = 20

  const { data: clientes, count, error } = await getClientes({ search, page, pageSize })

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-600">Erro ao carregar clientes: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie os clientes da sua empresa.</p>
      </div>
      <Suspense>
        <ClienteList
          clientes={clientes ?? []}
          total={count ?? 0}
          page={page}
          pageSize={pageSize}
          search={search}
        />
      </Suspense>
    </div>
  )
}
