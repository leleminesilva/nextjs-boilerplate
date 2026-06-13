'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '../types'

const LIST_PATH = '/configuracoes/equipes'

function revalidateEquipe(id?: string) {
  revalidatePath(LIST_PATH)
  if (id) revalidatePath(`${LIST_PATH}/${id}`)
  // Also revalidate agenda paths that use equipes
  revalidatePath('/agenda/equipes')
  if (id) revalidatePath(`/agenda/equipes/${id}`)
}

async function getEmpresaId(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', userId)
    .single()
  return data?.empresa_id ?? null
}

async function getCargo(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', userId)
    .single()
  return data?.cargo ?? null
}

export async function criarEquipe(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const cargo = await getCargo(supabase, user.id)
  if (cargo !== 'administrador' && cargo !== 'gerente') {
    return { error: 'Sem permissão para criar equipes.' }
  }

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const responsavelId = (formData.get('responsavel_id') as string)?.trim() || null
  const ativo = formData.get('ativo') !== 'false'
  const usuarioIds = formData.getAll('usuario_ids') as string[]

  const empresaId = await getEmpresaId(supabase, user.id)
  if (!empresaId) return { error: 'Empresa não encontrada.' }

  const { data: created, error } = await supabase
    .from('equipes')
    .insert({ empresa_id: empresaId, nome, responsavel_id: responsavelId, ativo })
    .select('id')
    .single()

  if (error || !created) return { error: 'Erro ao criar equipe.' }

  // Add initial members if selected
  if (usuarioIds.length > 0) {
    const membros = usuarioIds.map((uid) => ({
      empresa_id: empresaId,
      equipe_id: created.id,
      usuario_id: uid,
    }))
    await supabase.from('equipes_membros').insert(membros)
  }

  revalidateEquipe(created.id)
  redirect(`${LIST_PATH}/${created.id}`)
}

export async function atualizarEquipe(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const cargo = await getCargo(supabase, user.id)
  if (cargo !== 'administrador' && cargo !== 'gerente') {
    return { error: 'Sem permissão para editar equipes.' }
  }

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const responsavelId = (formData.get('responsavel_id') as string)?.trim() || null
  const ativo = formData.get('ativo') === 'true'

  const { error } = await supabase
    .from('equipes')
    .update({ nome, responsavel_id: responsavelId, ativo, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar equipe.' }

  revalidateEquipe(id)
  return { success: true, id }
}

export async function alterarStatusEquipe(
  id: string,
  ativo: boolean
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const cargo = await getCargo(supabase, user.id)
  if (cargo !== 'administrador') {
    return { error: 'Apenas administradores podem ativar/desativar equipes.' }
  }

  if (!ativo) {
    const hoje = new Date().toISOString().split('T')[0]
    const { data: osFutura } = await supabase
      .from('ordens_servico')
      .select('id')
      .eq('equipe_id', id)
      .not('status', 'in', '("concluida","cancelada")')
      .gte('data_instalacao', hoje)
      .limit(1)
      .maybeSingle()

    if (osFutura) {
      return { error: 'Não é possível desativar: existem instalações futuras agendadas.' }
    }
  }

  const { error } = await supabase
    .from('equipes')
    .update({ ativo, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: 'Erro ao alterar status da equipe.' }

  revalidateEquipe(id)
  return { success: true, id }
}

export async function excluirEquipe(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const cargo = await getCargo(supabase, user.id)
  if (cargo !== 'administrador') {
    return { error: 'Apenas administradores podem excluir equipes.' }
  }

  const { data: osVinculada } = await supabase
    .from('ordens_servico')
    .select('id')
    .eq('equipe_id', id)
    .limit(1)
    .maybeSingle()

  if (osVinculada) {
    return { error: 'Não é possível excluir: a equipe está vinculada a ordens de serviço.' }
  }

  await supabase.from('equipes_membros').delete().eq('equipe_id', id)

  const { error } = await supabase.from('equipes').delete().eq('id', id)
  if (error) return { error: 'Erro ao excluir equipe.' }

  revalidateEquipe()
  return { success: true }
}

export async function adicionarMembroEquipe(
  equipeId: string,
  usuarioId: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const cargo = await getCargo(supabase, user.id)
  if (cargo !== 'administrador' && cargo !== 'gerente') {
    return { error: 'Sem permissão para adicionar membros.' }
  }

  const empresaId = await getEmpresaId(supabase, user.id)
  if (!empresaId) return { error: 'Empresa não encontrada.' }

  const { error } = await supabase
    .from('equipes_membros')
    .insert({ empresa_id: empresaId, equipe_id: equipeId, usuario_id: usuarioId })

  if (error) {
    if (error.code === '23505') return { error: 'Este usuário já é membro desta equipe.' }
    return { error: 'Erro ao adicionar membro.' }
  }

  revalidatePath(`${LIST_PATH}/${equipeId}`)
  revalidatePath(`/agenda/equipes/${equipeId}`)
  return { success: true, id: equipeId }
}

export async function removerMembroEquipe(
  membroId: string,
  equipeId: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const cargo = await getCargo(supabase, user.id)
  if (cargo !== 'administrador' && cargo !== 'gerente') {
    return { error: 'Sem permissão para remover membros.' }
  }

  const { error } = await supabase
    .from('equipes_membros')
    .delete()
    .eq('id', membroId)

  if (error) return { error: 'Erro ao remover membro.' }

  revalidatePath(`${LIST_PATH}/${equipeId}`)
  revalidatePath(`/agenda/equipes/${equipeId}`)
  return { success: true, id: equipeId }
}
