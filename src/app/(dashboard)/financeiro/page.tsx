import { Suspense } from 'react'
import { getLancamentos, getFluxoCaixa, getLancamentosDoMes } from '@/features/financeiro/services/financeiro.service'
import { LancamentoList } from '@/features/financeiro/components/LancamentoList'
import { FluxoCaixa } from '@/features/financeiro/components/FluxoCaixa'
import type { FinanceiroTab, LancamentoComCliente } from '@/features/financeiro/types'
import FinanceiroTabs from './FinanceiroTabs'

interface Props {
  searchParams: Promise<{
    tab?: string; status?: string; search?: string; page?: string
    mes?: string; ano?: string
  }>
}

const VALID_TABS: FinanceiroTab[] = ['receber', 'pagar', 'fluxo']

export default async function FinanceiroPage({ searchParams }: Props) {
  const sp = await searchParams
  const tab = (VALID_TABS.includes(sp.tab as FinanceiroTab) ? sp.tab : 'receber') as FinanceiroTab

  const now = new Date()
  const mes = parseInt(sp.mes ?? '') || (now.getMonth() + 1)
  const ano = parseInt(sp.ano ?? '') || now.getFullYear()

  const page     = Math.max(1, parseInt(sp.page ?? '1') || 1)
  const pageSize = 20

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Financeiro</h1>
        <p className="text-sm text-gray-500 mt-1">Controle de receitas, despesas e fluxo de caixa.</p>
      </div>

      <Suspense>
        <FinanceiroTabs activeTab={tab} />

        {tab === 'receber' && (
          <ReceitasSection status={sp.status ?? ''} search={sp.search ?? ''} page={page} pageSize={pageSize} />
        )}
        {tab === 'pagar' && (
          <DespesasSection status={sp.status ?? ''} search={sp.search ?? ''} page={page} pageSize={pageSize} />
        )}
        {tab === 'fluxo' && (
          <FluxoSection mes={mes} ano={ano} />
        )}
      </Suspense>
    </div>
  )
}

async function ReceitasSection({ status, search, page, pageSize }: { status: string; search: string; page: number; pageSize: number }) {
  const { data, count } = await getLancamentos({ tipo: 'receita', status, search, page, pageSize })
  return (
    <LancamentoList
      lancamentos={(data ?? []) as unknown as LancamentoComCliente[]}
      total={count ?? 0} page={page} pageSize={pageSize}
      search={search} statusFilter={status} tipo="receita"
    />
  )
}

async function DespesasSection({ status, search, page, pageSize }: { status: string; search: string; page: number; pageSize: number }) {
  const { data, count } = await getLancamentos({ tipo: 'despesa', status, search, page, pageSize })
  return (
    <LancamentoList
      lancamentos={(data ?? []) as unknown as LancamentoComCliente[]}
      total={count ?? 0} page={page} pageSize={pageSize}
      search={search} statusFilter={status} tipo="despesa"
    />
  )
}

async function FluxoSection({ mes, ano }: { mes: number; ano: number }) {
  const [dados, { data: lancamentos }] = await Promise.all([
    getFluxoCaixa(mes, ano),
    getLancamentosDoMes(mes, ano),
  ])
  return (
    <FluxoCaixa
      dados={dados}
      lancamentos={(lancamentos ?? []) as unknown as LancamentoComCliente[]}
      mes={mes} ano={ano}
    />
  )
}
