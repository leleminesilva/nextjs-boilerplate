import { Suspense } from 'react'
import { getOrdensServico } from '@/features/os/services/os.service'
import { OSList } from '@/features/os/components/OSList'

interface Props {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>
}

export default async function OrdensServicoPage({ searchParams }: Props) {
  const { search = '', status = '', page: pageStr = '1' } = await searchParams
  const page     = Math.max(1, parseInt(pageStr, 10) || 1)
  const pageSize = 20

  const { data, total, error } = await getOrdensServico({ search, status, page, pageSize })

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-600">Erro ao carregar ordens de serviço: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ordens de Serviço</h1>
        <p className="text-sm text-gray-600 mt-1">
          OSs geradas a partir de orçamentos aprovados.
        </p>
      </div>
      <Suspense>
        <OSList
          ordens={data}
          total={total}
          page={page}
          pageSize={pageSize}
          search={search}
          statusFilter={status}
        />
      </Suspense>
    </div>
  )
}
