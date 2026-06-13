import { createClient } from '@/lib/supabase/server'

export async function getConfiguracoes() {
  const supabase = await createClient()
  return supabase
    .from('empresa_configuracoes')
    .select('*')
    .single()
}

export async function getProximosNumeros() {
  const supabase = await createClient()

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .single()

  if (!perfil) return { orcamento: null, os: null, pedido: null }

  const [orcResult, osResult, pedResult] = await Promise.all([
    supabase
      .from('orcamentos')
      .select('numero')
      .eq('empresa_id', perfil.empresa_id)
      .order('numero', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('ordens_servico')
      .select('numero')
      .eq('empresa_id', perfil.empresa_id)
      .order('numero', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('pedidos_fabrica')
      .select('numero')
      .eq('empresa_id', perfil.empresa_id)
      .order('numero', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  return {
    orcamento: (orcResult.data?.numero ?? 1000) + 1,
    os:        (osResult.data?.numero  ?? 0)    + 1,
    pedido:    (pedResult.data?.numero ?? 0)    + 1,
  }
}
