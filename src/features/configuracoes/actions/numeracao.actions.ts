'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type NumeracaoResult =
  | { success: true }
  | { error: string }

export async function salvarPrefixos(
  _prev: NumeracaoResult,
  formData: FormData
): Promise<NumeracaoResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id, cargo')
    .eq('id', user.id)
    .single()

  if (!perfil) return { error: 'Perfil não encontrado.' }
  if (perfil.cargo !== 'administrador') return { error: 'Apenas administradores podem alterar configurações.' }

  const prefixo_orcamento = (formData.get('prefixo_orcamento') as string)?.trim().toUpperCase() || 'ORC'
  const prefixo_os        = (formData.get('prefixo_os') as string)?.trim().toUpperCase()        || 'OS'
  const prefixo_pedido    = (formData.get('prefixo_pedido') as string)?.trim().toUpperCase()    || 'PED'

  const { error } = await supabase
    .from('empresa_configuracoes')
    .upsert({
      empresa_id: perfil.empresa_id,
      prefixo_orcamento,
      prefixo_os,
      prefixo_pedido,
    }, { onConflict: 'empresa_id' })

  if (error) return { error: 'Erro ao salvar configurações.' }

  revalidatePath('/configuracoes/numeracao')
  return { success: true }
}
