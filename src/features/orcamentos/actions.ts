'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, ItemFormState, OrcamentoStatus } from './types'

// ── helpers ──────────────────────────────────────────────────

function parseNum(val: FormDataEntryValue | null, fallback = 0): number {
  return parseFloat((val as string) || '0') || fallback
}

function calcItemRow(i: ItemFormState, empresaId: string, orcamentoId: string) {
  const largura = parseFloat(String(i.largura)) || 0
  const altura  = parseFloat(String(i.altura))  || 0
  const area    = largura > 0 && altura > 0
    ? Math.round(largura * altura * 10000) / 10000
    : null
  const valorM2      = i.valor_m2 ?? null
  const valorUnitario = area !== null && valorM2 !== null
    ? Math.round(area * valorM2 * 100) / 100
    : i.valor_unitario
  const total = Math.round(valorUnitario * i.quantidade * 100) / 100
  return {
    empresa_id:           empresaId,
    orcamento_id:         orcamentoId,
    produto_orcamento_id: i.produto_orcamento_id || null,
    descricao:            i.descricao,
    largura:              largura > 0 ? largura : null,
    altura:               altura  > 0 ? altura  : null,
    area,
    valor_m2:             valorM2,
    quantidade:           i.quantidade,
    valor_unitario:       valorUnitario,
    total,
  }
}

// ── Orçamentos ────────────────────────────────────────────────

export async function criarOrcamento(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const clienteId = formData.get('cliente_id') as string
  if (!clienteId) return { error: 'Selecione um cliente.' }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  let itens: ItemFormState[] = []
  try { itens = JSON.parse(formData.get('itens') as string) } catch { /* ok */ }

  const subtotal      = itens.reduce((s, i) => s + i.valor_unitario * i.quantidade, 0)
  const instalacao    = parseNum(formData.get('instalacao'))
  const frete         = parseNum(formData.get('frete'))
  const desconto      = parseNum(formData.get('desconto'))
  const total         = Math.max(0, subtotal + instalacao + frete - desconto)
  const validadeDias  = Math.max(1, parseInt((formData.get('validade_dias') as string) || '15', 10) || 15)

  const { data: orcamento, error: oErr } = await supabase
    .from('orcamentos')
    .insert({
      empresa_id:    perfil.empresa_id,
      criado_por:    user.id,
      cliente_id:    clienteId,
      status:        'rascunho',
      subtotal,
      instalacao,
      frete,
      desconto,
      total,
      validade_dias: validadeDias,
      observacoes:   (formData.get('observacoes') as string)?.trim() || null,
    })
    .select('id')
    .single()

  if (oErr || !orcamento) return { error: 'Erro ao criar orçamento.' }

  if (itens.length > 0) {
    const rows = itens.map((i) => calcItemRow(i, perfil.empresa_id, orcamento.id))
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

  let itens: ItemFormState[] = []
  try { itens = JSON.parse(formData.get('itens') as string) } catch { /* ok */ }

  const subtotal     = itens.reduce((s, i) => s + i.valor_unitario * i.quantidade, 0)
  const instalacao   = parseNum(formData.get('instalacao'))
  const frete        = parseNum(formData.get('frete'))
  const desconto     = parseNum(formData.get('desconto'))
  const total        = Math.max(0, subtotal + instalacao + frete - desconto)
  const validadeDias = Math.max(1, parseInt((formData.get('validade_dias') as string) || '15', 10) || 15)

  const { error: oErr } = await supabase
    .from('orcamentos')
    .update({
      subtotal,
      instalacao,
      frete,
      desconto,
      total,
      validade_dias: validadeDias,
      observacoes:   (formData.get('observacoes') as string)?.trim() || null,
    })
    .eq('id', id)

  if (oErr) return { error: 'Erro ao atualizar orçamento.' }

  await supabase.from('orcamento_itens').delete().eq('orcamento_id', id)

  if (itens.length > 0) {
    const { data: orc } = await supabase
      .from('orcamentos').select('empresa_id').eq('id', id).single()

    if (orc) {
      const rows = itens.map((i) => calcItemRow(i, orc.empresa_id, id))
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

  if (status === 'aprovado') {
    const { data: orc } = await supabase
      .from('orcamentos')
      .select('numero, empresa_id')
      .eq('id', id)
      .single()

    if (orc) {
      const { count } = await supabase
        .from('pendencias')
        .select('*', { count: 'exact', head: true })
        .eq('referencia_id', id)
        .eq('resolvida', false)

      if ((count ?? 0) === 0) {
        const numero = String(orc.numero).padStart(6, '0')
        await supabase.from('pendencias').insert({
          empresa_id:   orc.empresa_id,
          tipo:         'orcamento_aprovado',
          titulo:       `Orçamento #${numero} aprovado`,
          descricao:    'Aguardando continuidade operacional.',
          referencia_id: id,
        })
      }
    }
  }

  revalidatePath('/orcamentos')
  revalidatePath(`/orcamentos/${id}`)
  revalidatePath('/dashboard')
  revalidatePath('/pendencias')
  return { success: true, id }
}

// ── Catálogo de produtos (admin/gestor) ───────────────────────

export async function criarProdutoOrcamento(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const { data, error } = await supabase
    .from('produtos_orcamento')
    .insert({
      empresa_id:   perfil.empresa_id,
      nome,
      descricao:    (formData.get('descricao') as string)?.trim() || null,
      valor_m2:     parseNum(formData.get('valor_m2')),
      valor_minimo: parseNum(formData.get('valor_minimo')),
      ativo:        formData.get('ativo') !== 'false',
    })
    .select('id')
    .single()

  if (error || !data) return { error: 'Erro ao criar produto.' }

  revalidatePath('/orcamentos/produtos')
  redirect('/orcamentos/produtos')
}

export async function atualizarProdutoOrcamento(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const { error } = await supabase
    .from('produtos_orcamento')
    .update({
      nome,
      descricao:    (formData.get('descricao') as string)?.trim() || null,
      valor_m2:     parseNum(formData.get('valor_m2')),
      valor_minimo: parseNum(formData.get('valor_minimo')),
      ativo:        formData.get('ativo') !== 'false',
    })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar produto.' }

  revalidatePath('/orcamentos/produtos')
  revalidatePath(`/orcamentos/produtos/${id}`)
  return { success: true, id }
}
