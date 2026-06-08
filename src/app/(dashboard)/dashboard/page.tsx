import { Suspense } from 'react'
import {
  Users,
  FileText,
  CalendarDays,
  CircleDollarSign,
  Package,
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  AlertTriangle,
  DollarSign,
  CheckCircle2,
  ClipboardList,
  CalendarCheck,
  CalendarClock,
  Wrench,
  Factory,
  Send,
  Hammer,
  PackageCheck,
} from 'lucide-react'
import { StatCard, StatCardSkeleton } from '@/components/ui/StatCard'
import {
  getDashboardClientes,
  getDashboardOrcamentos,
  getDashboardAgenda,
  getDashboardOperacional,
} from '@/features/dashboard/services/dashboard.service'
import { getFluxoCaixa } from '@/features/financeiro/services/financeiro.service'
import { getEstoqueDashboard } from '@/features/estoque/services/estoque.service'
import { STATUS_LABEL, STATUS_COLOR } from '@/features/agenda/types'
import type { CompromissoStatus } from '@/features/agenda/types'
import { getPendenciasAbertas } from '@/features/pendencias'
import { PendenciasSection } from '@/features/pendencias/components/PendenciasSection'
import { getPedidosDashboard } from '@/features/pedidos-fabrica/services/pedidos-fabrica.service'

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function formatHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso))
}

function SectionHeader({ label }: { label: string }) {
  return (
    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
      {label}
    </h2>
  )
}

function GridSkeleton({ count, gridClass }: { count: number; gridClass: string }) {
  return (
    <div className={`grid ${gridClass} gap-4`}>
      <StatCardSkeleton count={count} />
    </div>
  )
}

export default async function DashboardPage() {
  const now = new Date()
  const mes = now.getMonth() + 1
  const ano = now.getFullYear()
  const dataFormatada = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1 capitalize">{dataFormatada}</p>
      </div>

      {/* Pendências */}
      <Suspense fallback={null}>
        <PendenciasDashboardSection />
      </Suspense>

      {/* Fornecedores / Produção */}
      <section>
        <SectionHeader label="Fornecedores / Produção" />
        <Suspense fallback={
          <GridSkeleton count={4} gridClass="grid-cols-2 sm:grid-cols-4" />
        }>
          <FornecedoresSection />
        </Suspense>
      </section>

      {/* Operacional */}
      <section>
        <SectionHeader label="Operacional" />
        <Suspense fallback={
          <GridSkeleton count={5} gridClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" />
        }>
          <OperacionalSection />
        </Suspense>
      </section>

      {/* Agenda — Hoje */}
      <section>
        <SectionHeader label="Agenda — Hoje" />
        <Suspense fallback={
          <div className="rounded-xl border border-gray-200 bg-white p-5 animate-pulse">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gray-200" />
              <div className="h-6 w-48 rounded bg-gray-200" />
            </div>
            <div className="h-20 rounded bg-gray-100" />
          </div>
        }>
          <AgendaSection />
        </Suspense>
      </section>

      {/* Financeiro */}
      <section>
        <SectionHeader label={`Financeiro — ${MESES[mes - 1]} ${ano}`} />
        <Suspense fallback={
          <GridSkeleton count={5} gridClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" />
        }>
          <FinanceiroSection mes={mes} ano={ano} />
        </Suspense>
      </section>

      {/* Clientes e Orçamentos */}
      <section>
        <SectionHeader label="Clientes e Orçamentos" />
        <Suspense fallback={
          <GridSkeleton count={4} gridClass="grid-cols-2 sm:grid-cols-4" />
        }>
          <ClientesOrcamentosSection />
        </Suspense>
      </section>

      {/* Estoque */}
      <section>
        <SectionHeader label="Estoque" />
        <Suspense fallback={
          <GridSkeleton count={3} gridClass="grid-cols-1 sm:grid-cols-3" />
        }>
          <EstoqueSection />
        </Suspense>
      </section>
    </div>
  )
}

async function OperacionalSection() {
  const dados = await getDashboardOperacional()
  const temAtrasadas = dados.os_atrasadas > 0

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <StatCard
        label="Instalações hoje"
        value={dados.instalacoes_hoje}
        description="agendadas para hoje"
        icon={CalendarCheck}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        compact
        href="/agenda"
      />
      <StatCard
        label="Instalações amanhã"
        value={dados.instalacoes_amanha}
        description="agendadas para amanhã"
        icon={CalendarClock}
        iconBg="bg-indigo-50"
        iconColor="text-indigo-600"
        compact
        href="/agenda"
      />
      <StatCard
        label="OS em execução"
        value={dados.os_em_execucao_hoje}
        description="em execução ou pronta"
        icon={Wrench}
        iconBg="bg-orange-50"
        iconColor="text-orange-600"
        valueColor="text-orange-700"
        compact
        href="/os?status=em_execucao"
      />
      <StatCard
        label="OS atrasadas"
        value={dados.os_atrasadas}
        description="data vencida, não concluídas"
        icon={AlertTriangle}
        iconBg={temAtrasadas ? 'bg-red-50' : 'bg-gray-100'}
        iconColor={temAtrasadas ? 'text-red-500' : 'text-gray-400'}
        valueColor={temAtrasadas ? 'text-red-600' : 'text-gray-900'}
        cardBg={temAtrasadas ? 'bg-red-50' : 'bg-white'}
        borderColor={temAtrasadas ? 'border-red-200' : 'border-gray-200'}
        compact
        href="/os"
      />
      <StatCard
        label="Concluídas no mês"
        value={dados.os_concluidas_mes}
        description="OS finalizadas este mês"
        icon={ClipboardList}
        iconBg="bg-green-50"
        iconColor="text-green-600"
        valueColor="text-green-700"
        compact
        href="/os?status=concluida"
      />
    </div>
  )
}

async function AgendaSection() {
  const dados = await getDashboardAgenda()

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="flex items-center gap-3 p-5 border-b border-gray-100">
        <div className="p-2 rounded-lg bg-indigo-50">
          <CalendarDays size={18} className="text-indigo-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-600">Compromissos de hoje</p>
          <p className="text-2xl font-bold text-gray-900">{dados.total}</p>
        </div>
      </div>

      {dados.compromissos.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-gray-400">Nenhum compromisso agendado para hoje.</p>
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Horário</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Título</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 hidden sm:table-cell">Cliente</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {dados.compromissos.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-xs font-mono text-gray-600">
                  {formatHora(c.data_hora)}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">{c.titulo}</td>
                <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                  {c.cliente?.nome ?? '—'}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[c.status as CompromissoStatus]}`}>
                    {STATUS_LABEL[c.status as CompromissoStatus]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

async function FinanceiroSection({ mes, ano }: { mes: number; ano: number }) {
  const dados = await getFluxoCaixa(mes, ano)
  const saldoPositivo = dados.saldo >= 0

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <StatCard
        label="Entradas"
        value={formatBRL(dados.entradas)}
        description="pagas no mês"
        icon={TrendingUp}
        iconBg="bg-green-50"
        iconColor="text-green-600"
        valueColor="text-green-700"
        compact
        href="/financeiro?tab=receber"
      />
      <StatCard
        label="Saídas"
        value={formatBRL(dados.saidas)}
        description="pagas no mês"
        icon={TrendingDown}
        iconBg="bg-red-50"
        iconColor="text-red-500"
        valueColor="text-red-600"
        compact
        href="/financeiro?tab=pagar"
      />
      <StatCard
        label="Saldo"
        value={formatBRL(dados.saldo)}
        description="realizado"
        icon={Wallet}
        iconBg={saldoPositivo ? 'bg-green-50' : 'bg-red-50'}
        iconColor={saldoPositivo ? 'text-green-600' : 'text-red-500'}
        valueColor={saldoPositivo ? 'text-green-700' : 'text-red-600'}
        cardBg={saldoPositivo ? 'bg-green-50' : 'bg-red-50'}
        borderColor={saldoPositivo ? 'border-green-200' : 'border-red-200'}
        compact
      />
      <StatCard
        label="A Receber"
        value={formatBRL(dados.aReceber)}
        description="em aberto"
        icon={CircleDollarSign}
        iconBg="bg-amber-50"
        iconColor="text-amber-600"
        valueColor="text-amber-700"
        compact
        href="/financeiro?tab=receber&status=aberto"
      />
      <StatCard
        label="A Pagar"
        value={formatBRL(dados.aPagar)}
        description="em aberto"
        icon={Clock}
        iconBg="bg-orange-50"
        iconColor="text-orange-600"
        valueColor="text-orange-700"
        compact
        href="/financeiro?tab=pagar&status=aberto"
      />
    </div>
  )
}

async function ClientesOrcamentosSection() {
  const [clientes, orcamentos] = await Promise.all([
    getDashboardClientes(),
    getDashboardOrcamentos(),
  ])

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <StatCard
        label="Clientes"
        value={clientes.total}
        description="clientes ativos"
        icon={Users}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        href="/clientes"
      />
      <StatCard
        label="Orçamentos"
        value={orcamentos.total}
        description="total cadastrado"
        icon={FileText}
        iconBg="bg-gray-100"
        iconColor="text-gray-500"
        href="/orcamentos"
      />
      <StatCard
        label="Aprovados"
        value={orcamentos.aprovados}
        description="orçamentos aprovados"
        icon={CheckCircle2}
        iconBg="bg-green-50"
        iconColor="text-green-600"
        valueColor="text-green-700"
        href="/orcamentos?status=aprovado"
      />
      <StatCard
        label="Pendentes"
        value={orcamentos.pendentes}
        description="aguardando resposta"
        icon={Clock}
        iconBg="bg-amber-50"
        iconColor="text-amber-600"
        valueColor="text-amber-700"
        href="/orcamentos?status=enviado"
      />
    </div>
  )
}

async function EstoqueSection() {
  const dados = await getEstoqueDashboard()
  const temBaixo = dados.totalBaixoEstoque > 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard
        label="Produtos em estoque"
        value={dados.totalProdutos}
        description="produtos ativos"
        icon={Package}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        href="/estoque"
      />
      <StatCard
        label="Estoque baixo"
        value={dados.totalBaixoEstoque}
        description="abaixo do mínimo"
        icon={AlertTriangle}
        iconBg={temBaixo ? 'bg-amber-100' : 'bg-gray-100'}
        iconColor={temBaixo ? 'text-amber-600' : 'text-gray-400'}
        valueColor={temBaixo ? 'text-amber-700' : 'text-gray-900'}
        cardBg={temBaixo ? 'bg-amber-50' : 'bg-white'}
        borderColor={temBaixo ? 'border-amber-200' : 'border-gray-200'}
        href="/estoque?tab=produtos"
      />
      <StatCard
        label="Valor em estoque"
        value={formatBRL(dados.valorTotalEstoque)}
        description="a preço de custo"
        icon={DollarSign}
        iconBg="bg-green-50"
        iconColor="text-green-600"
        compact
        href="/estoque"
      />
    </div>
  )
}

async function FornecedoresSection() {
  const dados = await getPedidosDashboard()
  const temAtrasados = dados.atrasados > 0

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <StatCard
        label="Aguardando envio"
        value={dados.aguardando_envio}
        description="pedidos não enviados"
        icon={Send}
        iconBg="bg-gray-100"
        iconColor="text-gray-500"
        compact
        href="/pedidos-fabrica"
      />
      <StatCard
        label="Em produção"
        value={dados.em_producao}
        description="enviados ou em fabricação"
        icon={Hammer}
        iconBg="bg-amber-50"
        iconColor="text-amber-600"
        valueColor="text-amber-700"
        compact
        href="/pedidos-fabrica"
      />
      <StatCard
        label="Recebidos hoje"
        value={dados.recebidos_hoje}
        description="materiais chegaram hoje"
        icon={PackageCheck}
        iconBg="bg-green-50"
        iconColor="text-green-600"
        valueColor="text-green-700"
        compact
        href="/pedidos-fabrica"
      />
      <StatCard
        label="Atrasados +30d"
        value={dados.atrasados}
        description="pedidos abertos há mais de 30 dias"
        icon={Factory}
        iconBg={temAtrasados ? 'bg-red-50' : 'bg-gray-100'}
        iconColor={temAtrasados ? 'text-red-500' : 'text-gray-400'}
        valueColor={temAtrasados ? 'text-red-600' : 'text-gray-900'}
        cardBg={temAtrasados ? 'bg-red-50' : 'bg-white'}
        borderColor={temAtrasados ? 'border-red-200' : 'border-gray-200'}
        compact
        href="/pedidos-fabrica"
      />
    </div>
  )
}

async function PendenciasDashboardSection() {
  const pendencias = await getPendenciasAbertas()
  if (pendencias.length === 0) return null

  return (
    <section className="space-y-3">
      <SectionHeader label={`Pendências (${pendencias.length})`} />
      <PendenciasSection pendencias={pendencias} />
    </section>
  )
}
