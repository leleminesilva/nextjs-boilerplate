import { createClient } from '@/lib/supabase/server'
import type { PedidoComItens, PedidoComOS, PedidoFabricaPDFData } from '../types'
import type { PedidoFabricaItemRow, EmpresaRow } from '@/types/supabase'

const PEDIDO_COM_OS_SELECT =
  '*, ordem_servico:ordens_servico(id, numero, cliente:clientes(id, nome))'

export async function getPedidosFabrica(): Promise<PedidoComOS[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('pedidos_fabrica')
    .select(PEDIDO_COM_OS_SELECT)
    .order('created_at', { ascending: false })
  return (data ?? []) as unknown as PedidoComOS[]
}

export async function getPedidoFabrica(id: string): Promise<PedidoComItens | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('pedidos_fabrica')
    .select('*, itens:pedidos_fabrica_itens(*)')
    .eq('id', id)
    .single()
  return data as unknown as PedidoComItens | null
}

export async function getPedidosPorOS(osId: string): Promise<PedidoComItens[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('pedidos_fabrica')
    .select('*, itens:pedidos_fabrica_itens(*)')
    .eq('ordem_servico_id', osId)
    .order('numero', { ascending: true })
  return (data ?? []) as unknown as PedidoComItens[]
}

export async function getPedidoParaPDF(id: string): Promise<PedidoFabricaPDFData | null> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const [pedidoResult, empresaResult] = await Promise.all([
    supabase
      .from('pedidos_fabrica')
      .select('*, itens:pedidos_fabrica_itens(*), ordem_servico:ordens_servico(id, numero, cliente:clientes(nome, telefone))')
      .eq('id', id)
      .single(),
    supabase
      .from('empresas')
      .select('*')
      .eq('id', perfil.empresa_id)
      .single(),
  ])

  if (pedidoResult.error || !pedidoResult.data) return null
  if (empresaResult.error || !empresaResult.data) return null

  type RawPedido = {
    id: string; empresa_id: string; numero: number; ordem_servico_id: string
    fornecedor: string; status: string; observacoes: string | null
    created_at: string; updated_at: string
    itens: PedidoFabricaItemRow[]
    ordem_servico: { id: string; numero: number; cliente: { nome: string; telefone: string | null } }
  }
  const raw = pedidoResult.data as unknown as RawPedido

  return {
    pedido: {
      id: raw.id, empresa_id: raw.empresa_id, numero: raw.numero,
      ordem_servico_id: raw.ordem_servico_id, fornecedor: raw.fornecedor,
      status: raw.status, observacoes: raw.observacoes,
      created_at: raw.created_at, updated_at: raw.updated_at,
    },
    itens: raw.itens ?? [],
    os: { id: raw.ordem_servico.id, numero: raw.ordem_servico.numero },
    cliente: raw.ordem_servico.cliente,
    empresa: empresaResult.data as EmpresaRow,
  }
}

export type DashboardPedidosData = {
  aguardando_envio: number
  em_producao: number
  recebidos_hoje: number
  atrasados: number
}

export async function getPedidosDashboard(): Promise<DashboardPedidosData> {
  try {
    const supabase = await createClient()
    const now = new Date()
    const hoje = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const hojeInicio = `${hoje}T00:00:00`
    const hojeFim    = `${hoje}T23:59:59`

    const [
      { count: aguardando },
      { count: emProducao },
      { count: recebidosHoje },
      { count: atrasados },
    ] = await Promise.all([
      supabase.from('pedidos_fabrica').select('*', { count: 'exact', head: true }).eq('status', 'aguardando_envio'),
      supabase.from('pedidos_fabrica').select('*', { count: 'exact', head: true }).in('status', ['enviado', 'em_producao']),
      supabase.from('pedidos_fabrica').select('*', { count: 'exact', head: true }).eq('status', 'recebido').gte('updated_at', hojeInicio).lte('updated_at', hojeFim),
      supabase.from('pedidos_fabrica').select('*', { count: 'exact', head: true }).in('status', ['aguardando_envio', 'enviado', 'em_producao', 'pronto']).lt('created_at', new Date(now.getTime() - 30 * 864e5).toISOString()),
    ])

    return {
      aguardando_envio: aguardando  ?? 0,
      em_producao:      emProducao  ?? 0,
      recebidos_hoje:   recebidosHoje ?? 0,
      atrasados:        atrasados   ?? 0,
    }
  } catch {
    return { aguardando_envio: 0, em_producao: 0, recebidos_hoje: 0, atrasados: 0 }
  }
}
