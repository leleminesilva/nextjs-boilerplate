import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, MapPin, Factory } from 'lucide-react'
import { getOrdemServico } from '@/features/os/services/os.service'
import { getProdutosParaSelect } from '@/features/estoque/services/estoque.service'
import { getEquipesParaSelect } from '@/features/agenda/services/agenda.service'
import { getPedidosPorOS } from '@/features/pedidos-fabrica/services/pedidos-fabrica.service'
import { OSStatusBadge } from '@/features/os/components/OSStatusBadge'
import { OSStatusPanel } from '@/features/os/components/OSStatusPanel'
import { MaterialSection } from '@/features/os/components/MaterialSection'
import { AgendamentoSection } from '@/features/agenda/components/AgendamentoSection'
import { GerarPedidoForm } from '@/features/pedidos-fabrica/components/GerarPedidoForm'
import { BotaoPDFPedido } from '@/features/pedidos-fabrica/components/BotaoPDFPedido'
import { STATUS_PEDIDO_LABEL, STATUS_PEDIDO_COLOR } from '@/features/pedidos-fabrica/types'
import type { StatusOS, OrdemServicoMaterialComProduto } from '@/features/os/types'
import type { StatusPedidoFabrica, PedidoComItens } from '@/features/pedidos-fabrica/types'
import type { EnderecoRow } from '@/types/supabase'

interface Props {
  params: Promise<{ id: string }>
}

function fmtData(iso: string | null) {
  if (!iso) return null
  return new Intl.DateTimeFormat('pt-BR').format(new Date(iso + 'T00:00:00'))
}

function fmtDataHora(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function fmtNum(v: number | null) {
  if (v == null) return '—'
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function buildMapsUrl(endereco: EnderecoRow): string {
  const partes = [
    endereco.logradouro,
    endereco.numero,
    endereco.bairro,
    endereco.cidade,
    endereco.estado,
  ].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(partes)}`
}

export default async function OrdemServicoDetalhePage({ params }: Props) {
  const { id } = await params

  const [os, { data: produtos }, equipes, pedidos] = await Promise.all([
    getOrdemServico(id),
    getProdutosParaSelect(),
    getEquipesParaSelect(),
    getPedidosPorOS(id),
  ])

  if (!os) notFound()

  const status       = os.status as StatusOS
  const isEncerrada  = status === 'concluida' || status === 'cancelada'
  const enderecos    = os.cliente?.enderecos ?? []
  const endereco     = enderecos.find((e: EnderecoRow) => e.principal) ?? enderecos[0] ?? null

  return (
    <div className="p-8 max-w-3xl space-y-8">

      {/* Header */}
      <div>
        <Link
          href="/os"
          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
          <ChevronLeft size={16} />
          Voltar para ordens de serviço
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              OS <span className="font-mono">#{String(os.numero).padStart(6, '0')}</span>
            </h1>
            {os.orcamento_id && (
              <p className="text-sm text-gray-600 mt-1">
                Gerada a partir do{' '}
                <Link href={`/orcamentos/${os.orcamento_id}`} className="text-blue-600 hover:underline">
                  orçamento vinculado
                </Link>
              </p>

            )}
          </div>
          <OSStatusBadge status={status} />
        </div>
      </div>

      {/* Cliente + Instalação */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

        {/* Dados do cliente */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-1.5">
          <h2 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Cliente</h2>
          <p className="font-semibold text-gray-900">{os.cliente.nome}</p>
          {os.cliente.telefone && (
            <p className="text-sm text-gray-600">{os.cliente.telefone}</p>
          )}
          {os.cliente.email && (
            <p className="text-sm text-gray-600">{os.cliente.email}</p>
          )}
          {endereco && (
            <div className="pt-1 text-sm text-gray-600 space-y-0.5">
              <p>
                {[endereco.logradouro, endereco.numero, endereco.complemento]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              {endereco.bairro && <p>{endereco.bairro}</p>}
              <p>
                {endereco.cidade}/{endereco.estado}
                {endereco.cep ? ` — ${endereco.cep}` : ''}
              </p>
              <div className="pt-2">
                <a
                  href={buildMapsUrl(endereco)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                >
                  <MapPin size={13} />
                  Abrir rota no Google Maps
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Dados da instalação */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-1.5">
          <h2 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Instalação</h2>
          <div className="flex items-baseline gap-2">
            <span className="text-sm text-gray-700">Data prevista:</span>
            <span className={`text-sm font-medium ${os.data_instalacao ? 'text-gray-900' : 'text-gray-600'}`}>
              {fmtData(os.data_instalacao) ?? 'Não agendada'}
            </span>
          </div>
          {os.hora_inicio && (
            <div className="flex items-baseline gap-2">
              <span className="text-sm text-gray-700">Horário:</span>
              <span className="text-sm font-medium text-gray-900">
                {os.hora_inicio.slice(0, 5)}
                {os.hora_fim ? `–${os.hora_fim.slice(0, 5)}` : ''}
              </span>
            </div>
          )}
          <div className="flex items-baseline gap-2">
            <span className="text-sm text-gray-700">Status:</span>
            <OSStatusBadge status={status} size="sm" />
          </div>
        </div>
      </div>

      {/* Itens */}
      {os.itens.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Itens da OS</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Descrição</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-20">L (m)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-20">A (m)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-24">Área (m²)</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 w-16">Qtd</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {os.itens.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-gray-900">{item.descricao}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.largura)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{fmtNum(item.altura)}</td>
                  <td className="px-4 py-2 text-right text-gray-600">
                    {item.area != null ? fmtNum(item.area) : '—'}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-gray-900">{item.quantidade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Status Panel */}
      {!isEncerrada && (
        <OSStatusPanel osId={id} currentStatus={status} />
      )}

      {/* Agendamento */}
      <AgendamentoSection
        osId={id}
        status={status}
        dataInstalacao={os.data_instalacao}
        horaInicio={os.hora_inicio ?? null}
        horaFim={os.hora_fim ?? null}
        equipeId={os.equipe_id ?? null}
        equipes={equipes}
      />

      {/* Pedidos para Fábrica */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <Factory size={16} className="text-amber-600" />
          <h2 className="text-sm font-semibold text-gray-900">
            Pedidos para Fábrica ({pedidos.length})
          </h2>
        </div>

        {pedidos.length > 0 && (
          <div className="divide-y divide-gray-100">
            {pedidos.map((p: PedidoComItens) => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <Link href={`/pedidos-fabrica/${p.id}`} className="font-mono font-medium text-amber-700 hover:underline text-sm">
                    #{String(p.numero).padStart(6, '0')}
                  </Link>
                  <span className="mx-2 text-gray-400">·</span>
                  <span className="text-sm text-gray-600">{p.fornecedor}</span>
                  <span className="ml-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_PEDIDO_COLOR[p.status as StatusPedidoFabrica]}`}>
                      {STATUS_PEDIDO_LABEL[p.status as StatusPedidoFabrica]}
                    </span>
                  </span>
                </div>
                <BotaoPDFPedido pedidoId={p.id} />
              </div>
            ))}
          </div>
        )}

        {!isEncerrada && (
          <div className="px-5 py-4 border-t border-gray-100 bg-gray-50">
            <GerarPedidoForm osId={id} />
          </div>
        )}
      </div>

      {/* Materiais */}
      <MaterialSection
        osId={id}
        status={status}
        materiais={os.materiais as OrdemServicoMaterialComProduto[]}
        produtos={produtos ?? []}
      />

      {/* Observações */}
      {os.observacoes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">Observações</h2>
          <p className="text-sm text-gray-600 whitespace-pre-line">{os.observacoes}</p>
        </div>
      )}

      {/* Histórico operacional */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
        <h2 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-4">
          Histórico operacional
        </h2>
        <dl className="space-y-2 text-sm">
          <div className="flex gap-3">
            <dt className="text-gray-600 w-40 shrink-0">Criada em:</dt>
            <dd className="text-gray-900">{fmtDataHora(os.created_at)}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-gray-600 w-40 shrink-0">Última atualização:</dt>
            <dd className="text-gray-900">{fmtDataHora(os.updated_at)}</dd>
          </div>
          {os.concluida_em && (
            <>
              <div className="flex gap-3 pt-2 border-t border-gray-200">
                <dt className="text-gray-600 w-40 shrink-0">Concluída por:</dt>
                <dd className="text-gray-900 font-medium">
                  {os.concluida_por_usuario?.nome ?? 'Usuário desconhecido'}
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="text-gray-600 w-40 shrink-0">Concluída em:</dt>
                <dd className="text-gray-900">{fmtDataHora(os.concluida_em)}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

    </div>
  )
}
