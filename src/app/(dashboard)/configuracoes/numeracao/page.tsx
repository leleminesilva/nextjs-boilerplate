import { getConfiguracoes, getProximosNumeros } from '@/features/configuracoes/services/numeracao.service'
import { NumeracaoForm } from '@/features/configuracoes/components/NumeracaoForm'

export default async function NumeracaoPage() {
  const [configResult, proximos] = await Promise.all([
    getConfiguracoes(),
    getProximosNumeros(),
  ])

  const config = configResult.data

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Numeração</h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure os prefixos e visualize os próximos números disponíveis.
        </p>
      </div>

      {/* Próximos números */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Próximo Orçamento', value: proximos.orcamento, prefix: config?.prefixo_orcamento ?? 'ORC' },
          { label: 'Próxima OS',        value: proximos.os,        prefix: config?.prefixo_os        ?? 'OS' },
          { label: 'Próximo Pedido',    value: proximos.pedido,    prefix: config?.prefixo_pedido    ?? 'PED' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-xs text-gray-500 mb-1">{item.label}</p>
            <p className="text-2xl font-bold text-gray-900">
              {item.prefix}-{String(item.value ?? 1).padStart(4, '0')}
            </p>
          </div>
        ))}
      </div>

      {/* Formulário de prefixos */}
      <NumeracaoForm
        prefixoOrcamento={config?.prefixo_orcamento ?? 'ORC'}
        prefixoOs={config?.prefixo_os ?? 'OS'}
        prefixoPedido={config?.prefixo_pedido ?? 'PED'}
      />
    </div>
  )
}
