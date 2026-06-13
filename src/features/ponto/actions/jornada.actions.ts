'use server'

import { revalidatePath } from 'next/cache'
import { upsertJornada } from '../services/jornada.service'
import type { JornadaDia } from '../types'

export async function salvarJornada(_prev: { error?: string } | null, formData: FormData): Promise<{ error?: string } | null> {
  const dias: JornadaDia[] = []

  for (let d = 0; d <= 6; d++) {
    const ativo    = formData.get(`ativo_${d}`) === 'on'
    const entrada1 = formData.get(`entrada_1_${d}`) as string | null
    const saida1   = formData.get(`saida_1_${d}`)   as string | null
    const entrada2 = formData.get(`entrada_2_${d}`) as string | null
    const saida2   = formData.get(`saida_2_${d}`)   as string | null

    dias.push({
      dia_semana: d,
      ativo,
      entrada_1: ativo && entrada1 ? entrada1 : null,
      saida_1:   ativo && saida1   ? saida1   : null,
      entrada_2: ativo && entrada2 ? entrada2 : null,
      saida_2:   ativo && saida2   ? saida2   : null,
    })
  }

  const result = await upsertJornada(dias)
  if (result.error) return { error: result.error }

  revalidatePath('/configuracoes/jornada')
  revalidatePath('/ponto/relatorios')
  return null
}
