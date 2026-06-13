'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { TemaValue, CorPrimaria, AparenciaResult } from '../types'

async function getPerfilAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('usuarios').select('empresa_id, cargo').eq('id', user.id).single()
  return data ? { ...data, userId: user.id, supabase } : null
}

export async function salvarTema(tema: TemaValue): Promise<AparenciaResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { error } = await supabase
    .from('usuarios')
    .update({ tema })
    .eq('id', user.id)

  if (error) return { error: 'Erro ao salvar tema.' }

  const cookieStore = await cookies()
  cookieStore.set('crm-theme', tema, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })

  // Sem revalidatePath: o DOM já foi atualizado pelo cliente imediatamente.
  // O cookie garante que o tema persiste na próxima navegação.
  return { success: true }
}

export async function salvarCorPrimaria(cor: CorPrimaria): Promise<AparenciaResult> {
  const perfil = await getPerfilAdmin()
  if (!perfil) return { error: 'Não autenticado.' }
  if (perfil.cargo !== 'administrador') return { error: 'Apenas administradores podem alterar cores.' }

  const { error } = await perfil.supabase
    .from('empresa_configuracoes')
    .upsert({ empresa_id: perfil.empresa_id, cor_primaria: cor }, { onConflict: 'empresa_id' })

  if (error) return { error: 'Erro ao salvar cor.' }

  const cookieStore = await cookies()
  cookieStore.set('crm-primary', cor, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })

  // Sem revalidatePath: o DOM já foi atualizado pelo cliente imediatamente.
  return { success: true }
}

export async function salvarLogo(logoUrl: string): Promise<AparenciaResult> {
  const perfil = await getPerfilAdmin()
  if (!perfil) return { error: 'Não autenticado.' }
  if (perfil.cargo !== 'administrador') return { error: 'Apenas administradores podem alterar o logo.' }

  // Update empresas.logo_url (used in PDFs and sidebar)
  const admin = createAdminClient()
  const { error } = await admin
    .from('empresas')
    .update({ logo_url: logoUrl })
    .eq('id', perfil.empresa_id)

  if (error) return { error: 'Erro ao salvar logo.' }

  revalidatePath('/configuracoes/aparencia')
  return { success: true }
}

export async function salvarFavicon(faviconUrl: string): Promise<AparenciaResult> {
  const perfil = await getPerfilAdmin()
  if (!perfil) return { error: 'Não autenticado.' }
  if (perfil.cargo !== 'administrador') return { error: 'Apenas administradores podem alterar o favicon.' }

  const { error } = await perfil.supabase
    .from('empresa_configuracoes')
    .upsert({ empresa_id: perfil.empresa_id, favicon_url: faviconUrl }, { onConflict: 'empresa_id' })

  if (error) return { error: 'Erro ao salvar favicon.' }

  revalidatePath('/configuracoes/aparencia')
  return { success: true }
}

export async function restaurarPadrao(): Promise<AparenciaResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase.from('usuarios').select('empresa_id, cargo').eq('id', user.id).single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  // Reset user theme
  await supabase.from('usuarios').update({ tema: 'system' }).eq('id', user.id)

  const cookieStore = await cookies()
  cookieStore.set('crm-theme', 'system', { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })

  // Reset company color (admin only)
  if (perfil.cargo === 'administrador') {
    await supabase.from('empresa_configuracoes')
      .upsert({ empresa_id: perfil.empresa_id, cor_primaria: 'blue' }, { onConflict: 'empresa_id' })
    cookieStore.set('crm-primary', 'blue', { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  }

  revalidatePath('/configuracoes/aparencia')
  return { success: true }
}
