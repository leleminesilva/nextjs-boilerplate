import { renderToBuffer } from '@react-pdf/renderer'
import { createClient } from '@/lib/supabase/server'
import { getOrcamentoParaPDF } from '@/features/orcamentos/services/orcamentos-pdf.service'
import { OrcamentoPDF } from '@/features/orcamentos/components/OrcamentoPDF'

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return new Response('Não autorizado.', { status: 401 })
  }

  const data = await getOrcamentoParaPDF(id)
  if (!data) {
    return new Response('Orçamento não encontrado.', { status: 404 })
  }

  const buffer = await renderToBuffer(<OrcamentoPDF data={data} />)

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="orcamento-${data.orcamento.numero}.pdf"`,
    },
  })
}
