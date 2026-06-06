import { Suspense } from 'react'
import { getProdutos, getMovimentacoes, getEstoqueDashboard } from '@/features/estoque/services/estoque.service'
import { EstoqueDashboard } from '@/features/estoque/components/EstoqueDashboard'
import { ProdutoList } from '@/features/estoque/components/ProdutoList'
import { MovimentacaoList } from '@/features/estoque/components/MovimentacaoList'
import type { EstoqueTab, ProdutoRow, MovimentacaoComProduto } from '@/features/estoque/types'
import EstoqueTabs from './EstoqueTabs'

interface Props {
  searchParams: Promise<{ tab?: string; search?: string; tipo?: string; page?: string }>
}

const VALID_TABS: EstoqueTab[] = ['dashboard', 'produtos', 'movimentacoes']

export default async function EstoquePage({ searchParams }: Props) {
  const sp   = await searchParams
  const tab  = (VALID_TABS.includes(sp.tab as EstoqueTab) ? sp.tab : 'dashboard') as EstoqueTab
  const page = Math.max(1, parseInt(sp.page ?? '1') || 1)

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Estoque</h1>
        <p className="text-sm text-gray-500 mt-1">Controle de produtos e movimentações.</p>
      </div>
      <Suspense>
        <EstoqueTabs activeTab={tab} />
        {tab === 'dashboard'      && <DashboardSection />}
        {tab === 'produtos'       && <ProdutosSection search={sp.search ?? ''} page={page} />}
        {tab === 'movimentacoes'  && <MovimentacoesSection tipo={sp.tipo ?? ''} page={page} />}
      </Suspense>
    </div>
  )
}

async function DashboardSection() {
  const dados = await getEstoqueDashboard()
  return <EstoqueDashboard dados={dados} />
}

async function ProdutosSection({ search, page }: { search: string; page: number }) {
  const pageSize = 20
  const { data, count } = await getProdutos({ search, page, pageSize })
  return (
    <ProdutoList
      produtos={(data ?? []) as ProdutoRow[]}
      total={count ?? 0} page={page} pageSize={pageSize} search={search}
    />
  )
}

async function MovimentacoesSection({ tipo, page }: { tipo: string; page: number }) {
  const pageSize = 20
  const { data, count } = await getMovimentacoes({ tipo, page, pageSize })
  return (
    <MovimentacaoList
      movimentacoes={(data ?? []) as unknown as MovimentacaoComProduto[]}
      total={count ?? 0} page={page} pageSize={pageSize} tipoFilter={tipo}
    />
  )
}
