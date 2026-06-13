'use server'

import { createClient } from '@/lib/supabase/server'
import type { JornadaDia } from '../types'

export async function getJornada(): Promise<JornadaDia[]> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('configuracao_jornada')
    .select('dia_semana, entrada_1, saida_1, entrada_2, saida_2, ativo')
    .order('dia_semana', { ascending: true })

  return (data ?? []) as JornadaDia[]
}

export async function getJornadaDia(dia_semana: number): Promise<JornadaDia | null> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('configuracao_jornada')
    .select('dia_semana, entrada_1, saida_1, entrada_2, saida_2, ativo')
    .eq('dia_semana', dia_semana)
    .single()

  return (data ?? null) as JornadaDia | null
}

export async function upsertJornada(dias: JornadaDia[]): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id, cargo')
    .eq('id', user.id)
    .single()

  if (!perfil) return { error: 'Perfil não encontrado' }
  if (perfil.cargo !== 'administrador') return { error: 'Sem permissão' }

  const rows = dias.map((d) => ({
    empresa_id: perfil.empresa_id,
    dia_semana: d.dia_semana,
    entrada_1:  d.ativo ? d.entrada_1 : null,
    saida_1:    d.ativo ? d.saida_1   : null,
    entrada_2:  d.ativo ? d.entrada_2 : null,
    saida_2:    d.ativo ? d.saida_2   : null,
    ativo:      d.ativo,
  }))

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('configuracao_jornada')
    .upsert(rows, { onConflict: 'empresa_id,dia_semana' })

  if (error) return { error: error.message }
  return {}
}
