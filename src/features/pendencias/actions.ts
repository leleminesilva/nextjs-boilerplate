'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from './types'

export async function resolverPendencia(id: string): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { error } = await supabase
    .from('pendencias')
    .update({
      resolvida:    true,
      resolvida_por: user.id,
      resolvida_em:  new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: 'Erro ao resolver pendência.' }

  revalidatePath('/dashboard')
  revalidatePath('/pendencias')
  return { success: true, id }
}
