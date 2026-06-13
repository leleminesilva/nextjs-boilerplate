import { getAuditoria, getEntidadesDisponiveis } from '@/features/auditoria/services/auditoria.service'
import { AuditoriaList } from '@/features/auditoria/components/AuditoriaList'

interface PageProps {
  searchParams: Promise<{
    search?: string
    entidade?: string
    acao?: string
    page?: string
  }>
}

export default async function AuditoriaPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page     = Math.max(1, parseInt(params.page ?? '1', 10))
  const pageSize = 30

  const [{ data: registros, count, error }, entidades] = await Promise.all([
    getAuditoria({
      search:   params.search,
      entidade: params.entidade,
      acao:     params.acao,
      page,
      pageSize,
    }),
    getEntidadesDisponiveis(),
  ])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Auditoria</h1>
        <p className="text-sm text-gray-500 mt-1">
          Histórico de criações, edições e exclusões registradas no sistema.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-red-600">Erro ao carregar auditoria: {error}</p>
      ) : (
        <AuditoriaList
          registros={registros}
          total={count}
          page={page}
          pageSize={pageSize}
          entidades={entidades}
        />
      )}
    </div>
  )
}
