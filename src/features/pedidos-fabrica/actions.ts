'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, StatusPedidoFabrica } from './types'

export async function gerarPedidoFabrica(
  osId: string,
  fornecedor: string
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id, cargo')
    .eq('id', user.id)
    .single()
  if (!perfil) return { error: 'Perfil não encontrado.' }
  if (!['administrador', 'gestor'].includes(perfil.cargo)) {
    return { error: 'Sem permissão.' }
  }

  const fornecedorTrimmed = fornecedor.trim()
  if (!fornecedorTrimmed) return { error: 'Informe o nome do fornecedor.' }

  const [{ data: os }, { data: osItens }, { data: numeroRow }] = await Promise.all([
    supabase.from('ordens_servico').select('numero').eq('id', osId).single(),
    supabase.from('ordens_servico_itens').select('descricao, largura, altura, area, quantidade').eq('ordem_servico_id', osId),
    supabase.rpc('next_pedido_fabrica_numero', { p_empresa_id: perfil.empresa_id }),
  ])
  if (!os) return { error: 'OS não encontrada.' }

  const numero = (numeroRow as number | null) ?? 1

  const { data: pedido, error: errPedido } = await supabase
    .from('pedidos_fabrica')
    .insert({
      empresa_id:       perfil.empresa_id,
      numero,
      ordem_servico_id: osId,
      fornecedor:       fornecedorTrimmed,
      status:           'aguardando_envio',
    })
    .select('id')
    .single()

  if (errPedido || !pedido) return { error: 'Erro ao criar pedido.' }

  const itens = osItens ?? []

  if (itens.length > 0) {
    await supabase.from('pedidos_fabrica_itens').insert(
      itens.map((i) => ({
        pedido_id:  pedido.id,
        descricao:  i.descricao,
        largura:    i.largura,
        altura:     i.altura,
        area:       i.area,
        quantidade: i.quantidade,
      }))
    )
  }

  const osNumero = String(os.numero).padStart(6, '0')
  const { count: pendCount } = await supabase
    .from('pendencias')
    .select('*', { count: 'exact', head: true })
    .eq('referencia_id', osId)
    .eq('tipo', 'orcamento_aprovado')
    .eq('resolvida', false)

  if ((pendCount ?? 0) > 0) {
    await supabase
      .from('pendencias')
      .update({ resolvida: true, resolvida_por: user.id, resolvida_em: new Date().toISOString() })
      .eq('referencia_id', osId)
      .eq('tipo', 'orcamento_aprovado')
      .eq('resolvida', false)
  }

  const pedidoNumero = String(numero).padStart(6, '0')
  await criarPendenciaSeNecessario(supabase, {
    empresa_id:    perfil.empresa_id,
    tipo:          'pedido_fabrica',
    titulo:        `Pedido #${pedidoNumero} gerado — OS #${osNumero}`,
    descricao:     `Pedido enviado para ${fornecedorTrimmed}. Aguardando produção.`,
    referencia_id: pedido.id,
    user_id:       user.id,
  })

  revalidatePath(`/os/${osId}`)
  revalidatePath('/pedidos-fabrica')
  revalidatePath('/dashboard')
  revalidatePath('/pendencias')
  return { success: true, id: pedido.id }
}

export async function atualizarStatusPedido(
  id: string,
  status: StatusPedidoFabrica
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: pedido } = await supabase
    .from('pedidos_fabrica')
    .select('numero, ordem_servico_id, status')
    .eq('id', id)
    .single()
  if (!pedido) return { error: 'Pedido não encontrado.' }

  const { error } = await supabase
    .from('pedidos_fabrica')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar status.' }

  if (status === 'recebido') {
    await receberMaterial(supabase, id, pedido, user.id)
  }

  revalidatePath(`/pedidos-fabrica/${id}`)
  revalidatePath(`/os/${pedido.ordem_servico_id}`)
  revalidatePath('/pedidos-fabrica')
  revalidatePath('/dashboard')
  revalidatePath('/pendencias')
  return { success: true, id }
}

// ── helpers internos ─────────────────────────────────────────

type SupabaseClient = Awaited<ReturnType<typeof createClient>>

async function criarPendenciaSeNecessario(
  supabase: SupabaseClient,
  opts: {
    empresa_id: string
    tipo: string
    titulo: string
    descricao: string
    referencia_id: string
    user_id: string
  }
) {
  const { count } = await supabase
    .from('pendencias')
    .select('*', { count: 'exact', head: true })
    .eq('referencia_id', opts.referencia_id)
    .eq('resolvida', false)
  if ((count ?? 0) === 0) {
    await supabase.from('pendencias').insert({
      empresa_id:    opts.empresa_id,
      tipo:          opts.tipo,
      titulo:        opts.titulo,
      descricao:     opts.descricao,
      referencia_id: opts.referencia_id,
    })
  }
}

async function receberMaterial(
  supabase: SupabaseClient,
  pedidoId: string,
  pedido: { numero: number; ordem_servico_id: string },
  userId: string
) {
  const { data: os } = await supabase
    .from('ordens_servico')
    .select('numero, empresa_id')
    .eq('id', pedido.ordem_servico_id)
    .single()
  if (!os) return

  await supabase
    .from('pendencias')
    .update({ resolvida: true, resolvida_por: userId, resolvida_em: new Date().toISOString() })
    .eq('referencia_id', pedidoId)
    .eq('resolvida', false)

  const pedidoNumero = String(pedido.numero).padStart(6, '0')
  const osNumero     = String(os.numero).padStart(6, '0')
  const { count } = await supabase
    .from('pendencias')
    .select('*', { count: 'exact', head: true })
    .eq('referencia_id', pedido.ordem_servico_id)
    .eq('tipo', 'material_recebido')
    .eq('resolvida', false)

  if ((count ?? 0) === 0) {
    await supabase.from('pendencias').insert({
      empresa_id:    os.empresa_id,
      tipo:          'material_recebido',
      titulo:        `Material recebido — OS #${osNumero}`,
      descricao:     `Pedido #${pedidoNumero} entregue. Pronto para agendamento de instalação.`,
      referencia_id: pedido.ordem_servico_id,
    })
  }
}
