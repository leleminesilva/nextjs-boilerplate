'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, StatusOS } from './types'

// ── converterOrcamentoEmOS ────────────────────────────────────

export async function converterOrcamentoEmOS(
  orcamentoId: string
): Promise<void> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado.')

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) throw new Error('Perfil não encontrado.')

  // Verificar duplicata
  const { data: osExistente } = await supabase
    .from('ordens_servico')
    .select('id')
    .eq('orcamento_id', orcamentoId)
    .maybeSingle()

  if (osExistente) {
    throw new Error('Este orçamento já possui uma Ordem de Serviço.')
  }

  // Buscar orçamento com itens
  const { data: orcamento, error: oErr } = await supabase
    .from('orcamentos')
    .select('*, orcamento_itens(*)')
    .eq('id', orcamentoId)
    .single()

  if (oErr || !orcamento) throw new Error('Orçamento não encontrado.')
  if (orcamento.status !== 'aprovado') {
    throw new Error('Somente orçamentos aprovados podem ser convertidos em OS.')
  }

  // Criar OS
  const { data: novaOS, error: osErr } = await supabase
    .from('ordens_servico')
    .insert({
      empresa_id:   perfil.empresa_id,
      orcamento_id: orcamentoId,
      cliente_id:   orcamento.cliente_id,
      status:       'aberta',
      observacoes:  orcamento.observacoes ?? null,
    })
    .select('id')
    .single()

  if (osErr || !novaOS) throw new Error('Erro ao criar Ordem de Serviço.')

  // Copiar itens
  const itensOrcamento = (orcamento as Record<string, unknown>).orcamento_itens as {
    descricao: string
    largura: number | null
    altura: number | null
    area: number | null
    quantidade: number
  }[]

  if (itensOrcamento?.length > 0) {
    const itensOS = itensOrcamento.map((i) => ({
      ordem_servico_id: novaOS.id,
      descricao:        i.descricao,
      largura:          i.largura ?? null,
      altura:           i.altura ?? null,
      area:             i.area ?? null,
      quantidade:       Math.round(i.quantidade) || 1,
    }))
    const { error: iErr } = await supabase.from('ordens_servico_itens').insert(itensOS)
    if (iErr) throw new Error('OS criada, mas houve erro ao copiar itens.')
  }

  revalidatePath('/os')
  redirect(`/os/${novaOS.id}`)
}

// ── atualizarStatusOS ─────────────────────────────────────────

export async function atualizarStatusOS(
  id: string,
  status: StatusOS
): Promise<ActionResult> {
  const supabase = await createClient()

  if (status === 'agendada') {
    const { data: os } = await supabase
      .from('ordens_servico')
      .select('*')
      .eq('id', id)
      .single()

    const ordemServico = os as {
      equipe_id?: string | null
      data_instalacao?: string | null
    } | null

    if (!ordemServico?.equipe_id || !ordemServico?.data_instalacao) {
      return { error: 'Defina equipe e data de instalação antes de agendar.' }
    }
  }

  const { error } = await supabase
    .from('ordens_servico')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar status.' }

  revalidatePath('/os')
  revalidatePath(`/os/${id}`)
  return { success: true, id }
}

// ── concluirOS ────────────────────────────────────────────────

export async function concluirOS(id: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { error } = await supabase.rpc('concluir_os', {
    p_os_id:   id,
    p_user_id: user.id,
  })

  if (error) {
    const msg = error.message ?? ''
    if (msg.includes('Estoque insuficiente')) {
      const clean = msg.replace(/^.*?EXCEPTION:\s*/i, '').replace(/\s*DETAIL:[\s\S]*$/, '')
      return { error: clean }
    }
    if (msg.includes('pronta_para_saida')) {
      return { error: 'A OS precisa estar com status "Pronta para Saída" para ser concluída.' }
    }
    return { error: 'Erro ao concluir OS.' }
  }

  revalidatePath('/os')
  revalidatePath(`/os/${id}`)
  return { success: true, id }
}

// ── adicionarMaterial ─────────────────────────────────────────

export async function adicionarMaterial(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const osId      = formData.get('ordem_servico_id') as string
  const produtoId = formData.get('produto_id') as string
  const qtd       = parseFloat((formData.get('quantidade') as string) || '0')

  if (!osId || !produtoId) return { error: 'Dados inválidos.' }
  if (qtd <= 0) return { error: 'Quantidade deve ser maior que zero.' }

  const { error } = await supabase
    .from('ordens_servico_materiais')
    .insert({ ordem_servico_id: osId, produto_id: produtoId, quantidade: qtd })

  if (error) return { error: 'Erro ao adicionar material.' }

  revalidatePath(`/os/${osId}`)
  return { success: true, id: osId }
}

// ── removerMaterial ───────────────────────────────────────────

export async function removerMaterial(
  materialId: string,
  osId: string
): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('ordens_servico_materiais')
    .delete()
    .eq('id', materialId)

  if (error) return { error: 'Erro ao remover material.' }

  revalidatePath(`/os/${osId}`)
  return { success: true }
}
