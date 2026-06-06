'use client'

import { FileText } from 'lucide-react'

interface BotaoPDFProps {
  orcamentoId: string
}

export function BotaoPDF({ orcamentoId }: BotaoPDFProps) {
  return (
    <a
      href={`/api/orcamentos/${orcamentoId}/pdf`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
    >
      <FileText size={15} />
      Gerar PDF
    </a>
  )
}
