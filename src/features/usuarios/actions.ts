'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { inviteUsuario } from '@/features/auth/services/auth-server.service'
import type { CargoEnum } from '@/types/supabase'
import type { ActionResult } from './types'

async function registrarAuditoria(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  acao: string,
  descricao: string,
  entidadeId: string
) {
  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', userId)
    .single()

  if (!perfil) return

  await supabase.from('auditoria').insert({
    empresa_id: perfil.empresa_id,
    usuario_id: userId,
    entidade: 'usuario',
    entidade_id: entidadeId,
    acao,
    descricao,
  })
}

export async function convidarUsuario(
  _prev: ActionResult,
  formData: FormData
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
  if (perfil.cargo !== 'administrador') return { error: 'Apenas administradores podem convidar usuários.' }

  const nome = (formData.get('nome') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()
  const cargo = (formData.get('cargo') as string)?.trim() as CargoEnum

  if (!nome) return { error: 'Nome é obrigatório.' }
  if (!email) return { error: 'Email é obrigatório.' }
  if (!cargo) return { error: 'Cargo é obrigatório.' }

  const { error } = await inviteUsuario({
    email,
    nome,
    cargo,
    empresaId: perfil.empresa_id,
  })

  if (error) {
    if (error.message.includes('already been registered')) {
      return { error: 'Este email já está cadastrado.' }
    }
    return { error: `Erro ao convidar: ${error.message}` }
  }

  // Audit log — we don't have the new user id yet (pending invite), log against inviter
  await registrarAuditoria(supabase, user.id, 'criacao', `Convite enviado para ${email} como ${cargo}`, user.id)

  revalidatePath('/configuracoes/usuarios')
  return { success: true }
}

export async function alterarCargo(
  usuarioId: string,
  novoCargo: CargoEnum
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  if (perfil?.cargo !== 'administrador') {
    return { error: 'Apenas administradores podem alterar cargos.' }
  }

  // Admin updates use the admin client to bypass RLS restrictions on other rows
  const admin = createAdminClient()
  const { error } = await admin
    .from('usuarios')
    .update({ cargo: novoCargo, updated_at: new Date().toISOString() })
    .eq('id', usuarioId)

  if (error) return { error: 'Erro ao alterar cargo.' }

  await registrarAuditoria(supabase, user.id, 'edicao', `Cargo alterado para ${novoCargo}`, usuarioId)

  revalidatePath('/configuracoes/usuarios')
  return { success: true }
}

export async function alterarStatusUsuario(
  usuarioId: string,
  ativo: boolean
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  if (perfil?.cargo !== 'administrador') {
    return { error: 'Apenas administradores podem ativar/desativar usuários.' }
  }

  if (usuarioId === user.id) {
    return { error: 'Você não pode desativar sua própria conta.' }
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('usuarios')
    .update({ ativo, updated_at: new Date().toISOString() })
    .eq('id', usuarioId)

  if (error) return { error: 'Erro ao alterar status do usuário.' }

  const acao = ativo ? 'ativacao' : 'desativacao'
  const descricao = ativo ? 'Usuário ativado' : 'Usuário desativado'
  await registrarAuditoria(supabase, user.id, acao, descricao, usuarioId)

  revalidatePath('/configuracoes/usuarios')
  return { success: true }
}
