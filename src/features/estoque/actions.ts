'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, MovimentacaoTipo } from './types'

export async function criarProduto(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const { data: perfil } = await supabase.from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { data, error } = await supabase
    .from('produtos')
    .insert({
      empresa_id:     perfil.empresa_id,
      nome,
      descricao:      (formData.get('descricao') as string)?.trim() || null,
      unidade:        (formData.get('unidade') as string) || 'un',
      estoque_atual:  parseFloat(formData.get('estoque_atual') as string) || 0,
      estoque_minimo: parseFloat(formData.get('estoque_minimo') as string) || 0,
      valor_custo:    parseFloat(formData.get('valor_custo') as string) || 0,
      valor_venda:    parseFloat(formData.get('valor_venda') as string) || 0,
    })
    .select('id')
    .single()

  if (error || !data) return { error: 'Erro ao criar produto.' }

  revalidatePath('/estoque')
  redirect(`/estoque/produtos/${data.id}`)
}

export async function atualizarProduto(id: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const { error } = await supabase
    .from('produtos')
    .update({
      nome,
      descricao:      (formData.get('descricao') as string)?.trim() || null,
      unidade:        (formData.get('unidade') as string) || 'un',
      estoque_minimo: parseFloat(formData.get('estoque_minimo') as string) || 0,
      valor_custo:    parseFloat(formData.get('valor_custo') as string) || 0,
      valor_venda:    parseFloat(formData.get('valor_venda') as string) || 0,
      ativo:          formData.get('ativo') !== 'false',
    })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar produto.' }

  revalidatePath('/estoque')
  revalidatePath(`/estoque/produtos/${id}`)
  return { success: true, id }
}

export async function registrarMovimentacao(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const produtoId = (formData.get('produto_id') as string)?.trim()
  const tipo      = formData.get('tipo') as MovimentacaoTipo
  const qtdStr    = formData.get('quantidade') as string

  if (!produtoId) return { error: 'Selecione um produto.' }
  if (!tipo || !['entrada','saida','ajuste'].includes(tipo)) return { error: 'Tipo inválido.' }

  const quantidade = parseFloat(qtdStr)
  if (isNaN(quantidade) || quantidade <= 0) return { error: 'Quantidade deve ser maior que zero.' }

  const { data: perfil } = await supabase.from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { error } = await supabase
    .from('movimentacoes_estoque')
    .insert({
      empresa_id: perfil.empresa_id,
      produto_id: produtoId,
      criado_por: user.id,
      tipo,
      quantidade,
      observacao: (formData.get('observacao') as string)?.trim() || null,
    })

  if (error) return { error: 'Erro ao registrar movimentação.' }

  revalidatePath('/estoque')
  redirect('/estoque?tab=movimentacoes')
}
