import Link from 'next/link'
import { Factory } from 'lucide-react'
import { getPedidosFabrica } from '@/features/pedidos-fabrica'
import {
  STATUS_PEDIDO_LABEL,
  STATUS_PEDIDO_COLOR,
  type StatusPedidoFabrica,
} from '@/features/pedidos-fabrica/types'

function fmtData(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(iso))
}

export default async function PedidosFabricaPage() {
  const pedidos = await getPedidosFabrica()

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos para Fábrica</h1>
          <p className="text-sm text-gray-600 mt-1">
            {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'} cadastrados
          </p>
        </div>
      </div>

      {pedidos.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <Factory size={36} className="mx-auto mb-3 text-gray-400" />
          <p className="text-sm text-gray-600">Nenhum pedido para fábrica criado ainda.</p>
          <p className="text-xs text-gray-600 mt-1">Gere pedidos a partir das Ordens de Serviço.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Pedido</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">OS</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Cliente</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Fornecedor</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Criado em</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pedidos.map((p) => {
                const os = p.ordem_servico as { id: string; numero: number; cliente: { nome: string } }
                return (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/pedidos-fabrica/${p.id}`} className="font-mono font-medium text-amber-700 hover:underline">
                        #{String(p.numero).padStart(6, '0')}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/os/${os.id}`} className="font-mono text-gray-600 hover:text-blue-600">
                        #{String(os.numero).padStart(6, '0')}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{os.cliente.nome}</td>
                    <td className="px-4 py-3 text-gray-700">{p.fornecedor}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_PEDIDO_COLOR[p.status as StatusPedidoFabrica]}`}>
                        {STATUS_PEDIDO_LABEL[p.status as StatusPedidoFabrica]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{fmtData(p.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
