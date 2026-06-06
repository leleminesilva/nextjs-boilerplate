'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, LancamentoTipo, LancamentoStatus } from './types'

export async function criarLancamento(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const tipo      = formData.get('tipo') as LancamentoTipo
  const descricao = (formData.get('descricao') as string)?.trim()
  const valorStr  = formData.get('valor') as string
  const vencimento = formData.get('vencimento') as string

  if (!tipo || !['receita','despesa'].includes(tipo)) return { error: 'Tipo inválido.' }
  if (!descricao)  return { error: 'Descrição é obrigatória.' }
  if (!valorStr)   return { error: 'Valor é obrigatório.' }
  if (!vencimento) return { error: 'Vencimento é obrigatório.' }

  const valor = parseFloat(valorStr)
  if (isNaN(valor) || valor <= 0) return { error: 'Valor deve ser maior que zero.' }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const clienteId    = (formData.get('cliente_id') as string)?.trim() || null
  const status       = (formData.get('status') as LancamentoStatus) || 'aberto'
  const dataPagamento = status === 'pago'
    ? (formData.get('data_pagamento') as string)?.trim() || new Date().toISOString().split('T')[0]
    : null

  const { data, error } = await supabase
    .from('lancamentos')
    .insert({
      empresa_id:     perfil.empresa_id,
      criado_por:     user.id,
      tipo,
      cliente_id:     tipo === 'receita' ? clienteId : null,
      descricao,
      valor,
      vencimento,
      data_pagamento: dataPagamento,
      status,
      observacoes:    (formData.get('observacoes') as string)?.trim() || null,
    })
    .select('id')
    .single()

  if (error || !data) return { error: 'Erro ao criar lançamento.' }

  revalidatePath('/financeiro')
  redirect(`/financeiro/${data.id}`)
}

export async function atualizarLancamento(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const descricao  = (formData.get('descricao') as string)?.trim()
  const valorStr   = formData.get('valor') as string
  const vencimento = formData.get('vencimento') as string
  const tipo       = formData.get('tipo') as LancamentoTipo

  if (!descricao)  return { error: 'Descrição é obrigatória.' }
  if (!vencimento) return { error: 'Vencimento é obrigatório.' }

  const valor = parseFloat(valorStr)
  if (isNaN(valor) || valor <= 0) return { error: 'Valor deve ser maior que zero.' }

  const status        = (formData.get('status') as LancamentoStatus) || 'aberto'
  const clienteId     = (formData.get('cliente_id') as string)?.trim() || null
  const dataPagamento = status === 'pago'
    ? (formData.get('data_pagamento') as string)?.trim() || new Date().toISOString().split('T')[0]
    : null

  const { error } = await supabase
    .from('lancamentos')
    .update({
      tipo,
      cliente_id:     tipo === 'receita' ? clienteId : null,
      descricao,
      valor,
      vencimento,
      data_pagamento: dataPagamento,
      status,
      observacoes:    (formData.get('observacoes') as string)?.trim() || null,
    })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar lançamento.' }

  revalidatePath('/financeiro')
  revalidatePath(`/financeiro/${id}`)
  return { success: true, id }
}

export async function marcarComoPago(id: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('lancamentos')
    .update({ status: 'pago', data_pagamento: new Date().toISOString().split('T')[0] })
    .eq('id', id)

  if (error) return { error: 'Erro ao marcar como pago.' }

  revalidatePath('/financeiro')
  return { success: true, id }
}

export async function excluirLancamento(id: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase.from('lancamentos').delete().eq('id', id)
  if (error) return { error: 'Erro ao excluir lançamento.' }

  revalidatePath('/financeiro')
  redirect('/financeiro')
}
