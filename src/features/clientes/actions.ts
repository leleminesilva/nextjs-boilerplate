'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from './types'

export async function criarCliente(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const tipo = formData.get('tipo') as string
  if (!tipo || !['pessoa_fisica', 'pessoa_juridica'].includes(tipo)) {
    return { error: 'Tipo inválido.' }
  }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()

  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { data, error } = await supabase
    .from('clientes')
    .insert({
      empresa_id: perfil.empresa_id,
      criado_por: user.id,
      tipo: tipo as 'pessoa_fisica' | 'pessoa_juridica',
      nome,
      cpf_cnpj: (formData.get('cpf_cnpj') as string)?.trim() || null,
      email: (formData.get('email') as string)?.trim() || null,
      telefone: (formData.get('telefone') as string)?.trim() || null,
      observacoes: (formData.get('observacoes') as string)?.trim() || null,
    })
    .select('id')
    .single()

  if (error || !data) {
    return { error: 'Erro ao criar cliente. Tente novamente.' }
  }

  revalidatePath('/clientes')
  redirect(`/clientes/${data.id}`)
}

export async function atualizarCliente(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const tipo = formData.get('tipo') as string
  if (!tipo || !['pessoa_fisica', 'pessoa_juridica'].includes(tipo)) {
    return { error: 'Tipo inválido.' }
  }

  const { error } = await supabase
    .from('clientes')
    .update({
      tipo: tipo as 'pessoa_fisica' | 'pessoa_juridica',
      nome,
      cpf_cnpj: (formData.get('cpf_cnpj') as string)?.trim() || null,
      email: (formData.get('email') as string)?.trim() || null,
      telefone: (formData.get('telefone') as string)?.trim() || null,
      observacoes: (formData.get('observacoes') as string)?.trim() || null,
    })
    .eq('id', id)

  if (error) {
    return { error: 'Erro ao atualizar cliente. Tente novamente.' }
  }

  revalidatePath('/clientes')
  revalidatePath(`/clientes/${id}`)
  return { success: true, id }
}

export async function alterarStatusCliente(id: string, ativo: boolean): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('clientes')
    .update({ ativo })
    .eq('id', id)

  if (error) return { error: 'Erro ao alterar status do cliente.' }

  revalidatePath('/clientes')
  revalidatePath(`/clientes/${id}`)
  return { success: true, id }
}

export async function criarEndereco(
  clienteId: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const logradouro = (formData.get('logradouro') as string)?.trim()
  const cidade = (formData.get('cidade') as string)?.trim()
  const estado = (formData.get('estado') as string)?.trim()

  if (!logradouro || !cidade || !estado) {
    return { error: 'Logradouro, cidade e estado são obrigatórios.' }
  }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()

  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { data, error } = await supabase
    .from('enderecos')
    .insert({
      empresa_id: perfil.empresa_id,
      cliente_id: clienteId,
      tipo: (formData.get('tipo') as 'residencial' | 'comercial' | 'obra' | 'outros') ?? 'residencial',
      cep: (formData.get('cep') as string)?.trim() || null,
      logradouro,
      numero: (formData.get('numero') as string)?.trim() || null,
      complemento: (formData.get('complemento') as string)?.trim() || null,
      bairro: (formData.get('bairro') as string)?.trim() || null,
      cidade,
      estado,
      principal: formData.get('principal') === 'true',
    })
    .select('id')
    .single()

  if (error || !data) {
    return { error: 'Erro ao criar endereço. Tente novamente.' }
  }

  revalidatePath(`/clientes/${clienteId}`)
  return { success: true, id: data.id }
}

export async function excluirEndereco(enderecoId: string, clienteId: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('enderecos')
    .delete()
    .eq('id', enderecoId)

  if (error) return { error: 'Erro ao excluir endereço.' }

  revalidatePath(`/clientes/${clienteId}`)
  return { success: true, id: enderecoId }
}
