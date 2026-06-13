import { createClient } from '@/lib/supabase/client'
import type { UserProfile } from '../types'

export type SignInResult =
  | { profile: UserProfile; error: null }
  | { profile: null; error: string }

// Full login flow: auth → fetch profile → validate cargo/ativo
export async function signIn(email: string, password: string): Promise<SignInResult> {
  const supabase = createClient()

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError || !authData.user) {
    console.error('[signIn] authError:', authError?.message, authError?.status)
    return { profile: null, error: authError?.message ?? 'Email ou senha inválidos.' }
  }

  const { data: profile, error: profileError } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', authData.user.id)
    .single()

  if (profileError || !profile) {
    console.error('[signIn] profileError:', profileError?.message, profileError?.code)
    await supabase.auth.signOut()
    return { profile: null, error: `Perfil não encontrado: ${profileError?.message ?? 'tabela usuarios vazia'}` }
  }

  if (!profile.ativo) {
    await supabase.auth.signOut()
    return { profile: null, error: 'Sua conta está inativa. Contate o administrador.' }
  }

  // Record last access (fire-and-forget, non-blocking)
  supabase
    .from('usuarios')
    .update({ ultimo_acesso: new Date().toISOString() })
    .eq('id', authData.user.id)
    .then(() => {})

  return { profile, error: null }
}

export async function signOut() {
  const supabase = createClient()
  return supabase.auth.signOut()
}
