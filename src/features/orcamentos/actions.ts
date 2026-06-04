'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, ItemFormState, OrcamentoStatus } from './types'

export async function criarOrcamento(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const clienteId = formData.get('cliente_id') as string
  if (!clienteId) return { error: 'Selecione um cliente.' }

  const itensJson = formData.get('itens') as string
  let itens: ItemFormState[] = []
  try { itens = JSON.parse(itensJson) } catch { /* empty list is ok */ }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const desconto  = parseFloat((formData.get('desconto') as string) || '0') || 0
  const subtotal  = itens.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0)
  const total     = Math.max(0, subtotal - desconto)

  const { data: orcamento, error: oErr } = await supabase
    .from('orcamentos')
    .insert({
      empresa_id:  perfil.empresa_id,
      criado_por:  user.id,
      cliente_id:  clienteId,
      status:      'rascunho',
      subtotal,
      desconto,
      total,
      observacoes: (formData.get('observacoes') as string)?.trim() || null,
    })
    .select('id')
    .single()

  if (oErr || !orcamento) return { error: 'Erro ao criar orçamento.' }

  if (itens.length > 0) {
    const rows = itens.map((i) => ({
      empresa_id:     perfil.empresa_id,
      orcamento_id:   orcamento.id,
      descricao:      i.descricao,
      quantidade:     i.quantidade,
      valor_unitario: i.valor_unitario,
      total:          i.quantidade * i.valor_unitario,
    }))
    const { error: iErr } = await supabase.from('orcamento_itens').insert(rows)
    if (iErr) return { error: 'Orçamento criado, mas houve erro nos itens.' }
  }

  revalidatePath('/orcamentos')
  redirect(`/orcamentos/${orcamento.id}`)
}

export async function atualizarOrcamento(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const itensJson = formData.get('itens') as string
  let itens: ItemFormState[] = []
  try { itens = JSON.parse(itensJson) } catch { /* empty */ }

  const desconto = parseFloat((formData.get('desconto') as string) || '0') || 0
  const subtotal = itens.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0)
  const total    = Math.max(0, subtotal - desconto)

  const { error: oErr } = await supabase
    .from('orcamentos')
    .update({
      subtotal,
      desconto,
      total,
      observacoes: (formData.get('observacoes') as string)?.trim() || null,
    })
    .eq('id', id)

  if (oErr) return { error: 'Erro ao atualizar orçamento.' }

  // Replace all items: delete existing, insert new
  await supabase.from('orcamento_itens').delete().eq('orcamento_id', id)

  if (itens.length > 0) {
    const { data: orcamento } = await supabase
      .from('orcamentos').select('empresa_id').eq('id', id).single()

    if (orcamento) {
      const rows = itens.map((i) => ({
        empresa_id:     orcamento.empresa_id,
        orcamento_id:   id,
        descricao:      i.descricao,
        quantidade:     i.quantidade,
        valor_unitario: i.valor_unitario,
        total:          i.quantidade * i.valor_unitario,
      }))
      await supabase.from('orcamento_itens').insert(rows)
    }
  }

  revalidatePath('/orcamentos')
  revalidatePath(`/orcamentos/${id}`)
  return { success: true, id }
}

export async function atualizarStatus(
  id: string,
  status: OrcamentoStatus
): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('orcamentos')
    .update({ status })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar status.' }

  revalidatePath('/orcamentos')
  revalidatePath(`/orcamentos/${id}`)
  return { success: true, id }
}
