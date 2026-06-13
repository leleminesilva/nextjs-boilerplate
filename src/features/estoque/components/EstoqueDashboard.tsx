import Link from 'next/link'
import { Package, AlertTriangle, DollarSign } from 'lucide-react'
import type { EstoqueDashboardData, ProdutoRow } from '../types'

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function AlertaBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
      <AlertTriangle size={11} />
      Estoque baixo
    </span>
  )
}

interface EstoqueDashboardProps {
  dados: EstoqueDashboardData
}

export function EstoqueDashboard({ dados }: EstoqueDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <Package size={18} className="text-blue-600" />
            </div>
            <p className="text-sm font-medium text-gray-600">Produtos em estoque</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{dados.totalProdutos}</p>
          <p className="text-xs text-gray-600 mt-1">produtos ativos</p>
        </div>

        <div className={`rounded-xl border p-5 ${dados.totalBaixoEstoque > 0 ? 'border-amber-200 bg-amber-50' : 'border-gray-200 bg-white'}`}>
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${dados.totalBaixoEstoque > 0 ? 'bg-amber-100' : 'bg-gray-100'}`}>
              <AlertTriangle size={18} className={dados.totalBaixoEstoque > 0 ? 'text-amber-600' : 'text-gray-400'} />
            </div>
            <p className="text-sm font-medium text-gray-600">Estoque baixo</p>
          </div>
          <p className={`text-3xl font-bold ${dados.totalBaixoEstoque > 0 ? 'text-amber-700' : 'text-gray-900'}`}>
            {dados.totalBaixoEstoque}
          </p>
          <p className="text-xs text-gray-600 mt-1">abaixo do mínimo</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <DollarSign size={18} className="text-green-600" />
            </div>
            <p className="text-sm font-medium text-gray-600">Valor total em estoque</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatBRL(dados.valorTotalEstoque)}</p>
          <p className="text-xs text-gray-600 mt-1">a preço de custo</p>
        </div>
      </div>

      {/* Produtos com estoque baixo */}
      {dados.produtosBaixoEstoque.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Produtos com estoque baixo
          </h2>
          <div className="rounded-xl border border-amber-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-amber-50 border-b border-amber-100">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Produto</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Atual</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Mínimo</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dados.produtosBaixoEstoque.map((p: ProdutoRow) => (
                  <tr key={p.id} className="hover:bg-amber-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {p.nome}
                      <span className="ml-2 text-xs text-gray-600">{p.unidade}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-amber-700">
                      {Number(p.estoque_atual).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {Number(p.estoque_minimo).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/estoque/movimentacoes/nova?produto=${p.id}`}
                        className="text-blue-600 hover:underline text-xs font-medium">
                        Registrar entrada
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
