import { renderToBuffer } from '@react-pdf/renderer'
import { createClient } from '@/lib/supabase/server'
import { getPedidoParaPDF } from '@/features/pedidos-fabrica/services/pedidos-fabrica.service'
import { PedidoFabricaPDF } from '@/features/pedidos-fabrica/components/PedidoFabricaPDF'

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Não autorizado.', { status: 401 })

  const data = await getPedidoParaPDF(id)
  if (!data) return new Response('Pedido não encontrado.', { status: 404 })

  const buffer = await renderToBuffer(<PedidoFabricaPDF data={data} />)
  const num    = String(data.pedido.numero).padStart(6, '0')

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="pedido-fabrica-${num}.pdf"`,
    },
  })
}
