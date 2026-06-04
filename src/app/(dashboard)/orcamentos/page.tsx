import { Suspense } from 'react'
import { getOrcamentos } from '@/features/orcamentos/services/orcamentos.service'
import { OrcamentoList } from '@/features/orcamentos/components/OrcamentoList'
import type { OrcamentoListItem } from '@/features/orcamentos/types'

interface Props {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>
}

export default async function OrcamentosPage({ searchParams }: Props) {
  const { search = '', status = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, parseInt(pageStr, 10) || 1)
  const pageSize = 20

  const { data, count, error } = await getOrcamentos({ search, status, page, pageSize })

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-600">Erro ao carregar orçamentos: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orçamentos</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie os orçamentos da sua empresa.</p>
      </div>
      <Suspense>
        <OrcamentoList
          orcamentos={(data ?? []) as unknown as OrcamentoListItem[]}
          total={count ?? 0}
          page={page}
          pageSize={pageSize}
          search={search}
          statusFilter={status}
        />
      </Suspense>
    </div>
  )
}
