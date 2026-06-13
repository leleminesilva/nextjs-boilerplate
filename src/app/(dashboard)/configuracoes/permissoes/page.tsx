import { Check, X } from 'lucide-react'
import { ROUTE_PERMISSIONS, CARGO_LABEL, CARGOS_DISPONIVEIS } from '@/features/permissoes/config'
import type { CargoEnum } from '@/types/supabase'

const MODULOS = [
  { label: 'Dashboard',        prefix: '/dashboard' },
  { label: 'Clientes',         prefix: '/clientes' },
  { label: 'Orçamentos',       prefix: '/orcamentos' },
  { label: 'Ordens de Serviço',prefix: '/os' },
  { label: 'Agenda',           prefix: '/agenda' },
  { label: 'Pendências',       prefix: '/pendencias' },
  { label: 'Pedidos Fábrica',  prefix: '/pedidos-fabrica' },
  { label: 'Financeiro',       prefix: '/financeiro' },
  { label: 'Estoque',          prefix: '/estoque' },
  { label: 'Configurações',    prefix: '/configuracoes' },
]

export default function PermissoesPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Permissões</h1>
        <p className="text-sm text-gray-500 mt-1">
          Matriz de acesso por cargo. Apenas visualização — as permissões são definidas em código.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600 min-w-[160px]">Módulo</th>
              {CARGOS_DISPONIVEIS.map((cargo) => (
                <th key={cargo} className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">
                  {CARGO_LABEL[cargo]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {MODULOS.map((mod) => {
              const permitidos = ROUTE_PERMISSIONS[mod.prefix] ?? []
              return (
                <tr key={mod.prefix} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{mod.label}</td>
                  {CARGOS_DISPONIVEIS.map((cargo) => {
                    const tem = permitidos.includes(cargo as CargoEnum)
                    return (
                      <td key={cargo} className="px-4 py-3 text-center">
                        {tem ? (
                          <Check size={16} className="mx-auto text-green-500" />
                        ) : (
                          <X size={16} className="mx-auto text-gray-300" />
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400">
        * Administradores têm acesso total a todos os módulos, incluindo Configurações.
      </p>
    </div>
  )
}
