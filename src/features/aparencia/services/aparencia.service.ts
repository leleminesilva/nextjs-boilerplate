import { createClient } from '@/lib/supabase/server'
import type { AparenciaConfig } from '../types'

export async function getAparenciaConfig(userId: string): Promise<AparenciaConfig> {
  const supabase = await createClient()

  const [perfilResult, configResult, empresaResult] = await Promise.all([
    supabase.from('usuarios').select('tema, empresa_id').eq('id', userId).single(),
    supabase.from('empresa_configuracoes').select('cor_primaria, favicon_url').single(),
    supabase.from('empresas').select('logo_url').single(),
  ])

  return {
    tema:        (perfilResult.data?.tema   ?? 'system') as AparenciaConfig['tema'],
    corPrimaria: (configResult.data?.cor_primaria ?? 'blue') as AparenciaConfig['corPrimaria'],
    logoUrl:     empresaResult.data?.logo_url ?? null,
    faviconUrl:  configResult.data?.favicon_url ?? null,
  }
}
