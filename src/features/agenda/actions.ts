'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, CompromissoStatus } from './types'

export async function criarCompromisso(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const titulo    = (formData.get('titulo') as string)?.trim()
  const clienteId = (formData.get('cliente_id') as string)?.trim()
  const data      = (formData.get('data') as string)?.trim()
  const hora      = (formData.get('hora') as string)?.trim()

  if (!titulo)    return { error: 'Título é obrigatório.' }
  if (!clienteId) return { error: 'Selecione um cliente.' }
  if (!data)      return { error: 'Data é obrigatória.' }
  if (!hora)      return { error: 'Hora é obrigatória.' }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { data: created, error } = await supabase
    .from('compromissos')
    .insert({
      empresa_id: perfil.empresa_id,
      cliente_id: clienteId,
      criado_por: user.id,
      titulo,
      descricao:  (formData.get('descricao') as string)?.trim() || null,
      data_hora:  new Date(`${data}T${hora}`).toISOString(),
      status:     'agendado',
    })
    .select('id')
    .single()

  if (error || !created) return { error: 'Erro ao criar compromisso.' }

  revalidatePath('/agenda')
  redirect(`/agenda/${created.id}`)
}

export async function atualizarCompromisso(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const titulo    = (formData.get('titulo') as string)?.trim()
  const clienteId = (formData.get('cliente_id') as string)?.trim()
  const data      = (formData.get('data') as string)?.trim()
  const hora      = (formData.get('hora') as string)?.trim()

  if (!titulo)    return { error: 'Título é obrigatório.' }
  if (!clienteId) return { error: 'Selecione um cliente.' }
  if (!data)      return { error: 'Data é obrigatória.' }
  if (!hora)      return { error: 'Hora é obrigatória.' }

  const { error } = await supabase
    .from('compromissos')
    .update({
      cliente_id: clienteId,
      titulo,
      descricao:  (formData.get('descricao') as string)?.trim() || null,
      data_hora:  new Date(`${data}T${hora}`).toISOString(),
      status:     (formData.get('status') as CompromissoStatus) ?? 'agendado',
    })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar compromisso.' }

  revalidatePath('/agenda')
  revalidatePath(`/agenda/${id}`)
  return { success: true, id }
}

export async function concluirCompromisso(id: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('compromissos')
    .update({ status: 'concluido' })
    .eq('id', id)

  if (error) return { error: 'Erro ao concluir compromisso.' }

  revalidatePath('/agenda')
  return { success: true, id }
}

export async function excluirCompromisso(id: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase.from('compromissos').delete().eq('id', id)
  if (error) return { error: 'Erro ao excluir compromisso.' }

  revalidatePath('/agenda')
  redirect('/agenda')
}
