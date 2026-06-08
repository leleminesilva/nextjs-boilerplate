'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult, CompromissoStatus } from './types'

// ── Compromissos (existente — sem alteração) ──────────────────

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

// ── Equipes ───────────────────────────────────────────────────

export async function criarEquipe(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const nome = (formData.get('nome') as string)?.trim()
  if (!nome) return { error: 'Nome é obrigatório.' }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { data: created, error } = await supabase
    .from('equipes')
    .insert({ empresa_id: perfil.empresa_id, nome })
    .select('id')
    .single()

  if (error || !created) return { error: 'Erro ao criar equipe.' }

  revalidatePath('/agenda/equipes')
  redirect(`/agenda/equipes/${created.id}`)
}

export async function atualizarEquipe(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const nome  = (formData.get('nome') as string)?.trim()
  const ativo = formData.get('ativo') === 'true'

  if (!nome) return { error: 'Nome é obrigatório.' }

  const { error } = await supabase
    .from('equipes')
    .update({ nome, ativo, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: 'Erro ao atualizar equipe.' }

  revalidatePath('/agenda/equipes')
  revalidatePath(`/agenda/equipes/${id}`)
  return { success: true, id }
}

export async function toggleEquipeAtivo(
  id: string,
  ativo: boolean
): Promise<ActionResult> {
  const supabase = await createClient()

  // Ao desativar: verificar OS futuras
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
      return { error: 'Não é possível desativar a equipe porque existem instalações futuras agendadas.' }
    }
  }

  const { error } = await supabase
    .from('equipes')
    .update({ ativo, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: 'Erro ao alterar status da equipe.' }

  revalidatePath('/agenda/equipes')
  revalidatePath(`/agenda/equipes/${id}`)
  return { success: true, id }
}

export async function adicionarMembro(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const equipeId  = (formData.get('equipe_id') as string)?.trim()
  const usuarioId = (formData.get('usuario_id') as string)?.trim()

  if (!equipeId || !usuarioId) return { error: 'Dados inválidos.' }

  const { data: perfil } = await supabase
    .from('usuarios').select('empresa_id').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const { error } = await supabase
    .from('equipes_membros')
    .insert({ empresa_id: perfil.empresa_id, equipe_id: equipeId, usuario_id: usuarioId })

  if (error) {
    if (error.code === '23505') return { error: 'Este usuário já faz parte da equipe.' }
    return { error: 'Erro ao adicionar membro.' }
  }

  revalidatePath(`/agenda/equipes/${equipeId}`)
  return { success: true, id: equipeId }
}

export async function removerMembro(
  membroId: string,
  equipeId: string
): Promise<ActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('equipes_membros')
    .delete()
    .eq('id', membroId)

  if (error) return { error: 'Erro ao remover membro.' }

  revalidatePath(`/agenda/equipes/${equipeId}`)
  return { success: true, id: equipeId }
}

// ── Agendamento de OS ─────────────────────────────────────────

export async function agendarOS(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const osId         = (formData.get('os_id') as string)?.trim()
  const data         = (formData.get('data_instalacao') as string)?.trim()
  const horaInicio   = (formData.get('hora_inicio') as string)?.trim() || null
  const horaFim      = (formData.get('hora_fim') as string)?.trim() || null
  const equipeId     = (formData.get('equipe_id') as string)?.trim() || null

  if (!osId)  return { error: 'OS não identificada.' }
  if (!data)  return { error: 'Data de instalação é obrigatória.' }

  // Validar horários
  if (horaInicio && horaFim && horaFim <= horaInicio) {
    return { error: 'Hora final deve ser maior que a hora inicial.' }
  }

  // Verificar se equipe está ativa
  if (equipeId) {
    const { data: equipe } = await supabase
      .from('equipes')
      .select('ativo')
      .eq('id', equipeId)
      .single()

    if (equipe && !equipe.ativo) {
      return { error: 'A equipe selecionada está inativa.' }
    }
  }

  // Verificar conflito de horário (apenas se ambos os horários definidos)
  if (equipeId && horaInicio && horaFim) {
    const { data: conflitos } = await supabase.rpc('verificar_conflito_equipe', {
      p_equipe_id: equipeId,
      p_data:      data,
      p_inicio:    horaInicio,
      p_fim:       horaFim,
      p_os_id:     osId,
    })

    if (conflitos && conflitos.length > 0) {
      const c = conflitos[0]
      const numStr = String(c.numero).padStart(6, '0')
      const h1 = c.hora_inicio ? c.hora_inicio.slice(0, 5) : ''
      const h2 = c.hora_fim    ? c.hora_fim.slice(0, 5)    : ''
      return { error: `Esta equipe já possui uma instalação agendada neste horário (OS #${numStr}, ${h1}–${h2}).` }
    }
  }

  const { error } = await supabase
    .from('ordens_servico')
    .update({
      data_instalacao: data,
      hora_inicio:     horaInicio,
      hora_fim:        horaFim,
      equipe_id:       equipeId,
      updated_at:      new Date().toISOString(),
    })
    .eq('id', osId)

  if (error) return { error: 'Erro ao salvar agendamento.' }

  revalidatePath(`/os/${osId}`)
  revalidatePath('/agenda')
  return { success: true, id: osId }
}
