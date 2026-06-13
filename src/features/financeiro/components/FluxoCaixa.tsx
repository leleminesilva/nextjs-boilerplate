'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { FluxoCaixaData, LancamentoComCliente, LancamentoTipo, LancamentoStatus } from '../types'
import { STATUS_LABEL, STATUS_COLOR } from '../types'

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
]

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function formatDate(iso?: string | null) {
  if (!iso) return '—'
  const d = new Date(`${iso}T12:00:00`)
  if (isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('pt-BR').format(d)
}

interface FluxoCaixaProps {
  dados: FluxoCaixaData
  lancamentos: LancamentoComCliente[]
  mes: number
  ano: number
}

export function FluxoCaixa({ dados, lancamentos, mes, ano }: FluxoCaixaProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const navMes = useCallback(
    (delta: number) => {
      let novoMes = mes + delta
      let novoAno = ano
      if (novoMes < 1)  { novoMes = 12; novoAno-- }
      if (novoMes > 12) { novoMes = 1;  novoAno++ }
      const params = new URLSearchParams(searchParams.toString())
      params.set('mes', String(novoMes))
      params.set('ano', String(novoAno))
      params.set('tab', 'fluxo')
      router.replace(`${pathname}?${params.toString()}`)
    },
    [mes, ano, router, pathname, searchParams]
  )

  const saldoPositivo = dados.saldo >= 0

  return (
    <div className="space-y-6">
      {/* Navegação do mês */}
      <div className="flex items-center justify-between">
        <button onClick={() => navMes(-1)}
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
          <ChevronLeft size={18} />
        </button>
        <span className="text-base font-semibold text-gray-900">
          {MESES[mes - 1]} {ano}
        </span>
        <button onClick={() => navMes(1)}
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-600 mb-1">Entradas</p>
          <p className="text-lg font-bold text-green-700">{formatBRL(dados.entradas)}</p>
          <p className="text-xs text-gray-600 mt-0.5">pagas</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-600 mb-1">Saídas</p>
          <p className="text-lg font-bold text-red-600">{formatBRL(dados.saidas)}</p>
          <p className="text-xs text-gray-600 mt-0.5">pagas</p>
        </div>
        <div className={`rounded-xl border p-4 ${saldoPositivo ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
          <p className="text-xs font-medium text-gray-600 mb-1">Saldo</p>
          <p className={`text-lg font-bold ${saldoPositivo ? 'text-green-700' : 'text-red-600'}`}>
            {formatBRL(dados.saldo)}
          </p>
          <p className="text-xs text-gray-600 mt-0.5">realizado</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-600 mb-1">Pendentes</p>
          <div className="flex gap-2 items-baseline">
            <span className="text-sm font-semibold text-green-600">+{formatBRL(dados.aReceber)}</span>
            <span className="text-xs text-gray-600">/</span>
            <span className="text-sm font-semibold text-red-500">-{formatBRL(dados.aPagar)}</span>
          </div>
          <p className="text-xs text-gray-600 mt-0.5">receber / pagar</p>
        </div>
      </div>

      {/* Extrato do mês */}
      {lancamentos.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-sm text-gray-600">Nenhum lançamento neste mês.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-sm font-medium text-gray-700">Extrato do mês</p>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Descrição</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden sm:table-cell">Data</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Valor</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lancamentos.map((l) => {
                const isReceita = (l.tipo as LancamentoTipo) === 'receita'
                const status = l.status as LancamentoStatus
                const dataRef = l.data_pagamento ?? l.vencimento
                return (
                  <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{l.descricao}</div>
                      {isReceita && l.cliente && (
                        <div className="text-xs text-gray-600">{l.cliente.nome}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                      {formatDate(dataRef)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      <span className={isReceita ? 'text-green-700' : 'text-red-600'}>
                        {isReceita ? '+' : '-'} {formatBRL(Number(l.valor))}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[status]}`}>
                        {STATUS_LABEL[status]}
                      </span>
                    </td>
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
