import { createClient } from '@/lib/supabase/server'
import type { OrcamentoRow, OrcamentoItemRow, ClienteRow, EnderecoRow, EmpresaRow } from '@/types/supabase'

export type OrcamentoPDFData = {
  orcamento: OrcamentoRow
  itens: OrcamentoItemRow[]
  cliente: ClienteRow
  enderecoPrincipal: EnderecoRow | null
  empresa: EmpresaRow
}

export async function getOrcamentoParaPDF(id: string): Promise<OrcamentoPDFData | null> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return null

  const [orcResult, empresaResult] = await Promise.all([
    supabase
      .from('orcamentos')
      .select('*, itens:orcamento_itens(*), cliente:clientes(*, enderecos(*))')
      .eq('id', id)
      .single(),
    supabase
      .from('empresas')
      .select('*')
      .eq('id', perfil.empresa_id)
      .single(),
  ])

  if (orcResult.error || !orcResult.data) return null
  if (empresaResult.error || !empresaResult.data) return null

  const { itens, cliente, ...orcamento } = orcResult.data as unknown as {
    itens: OrcamentoItemRow[]
    cliente: ClienteRow & { enderecos: EnderecoRow[] }
  } & OrcamentoRow

  const { enderecos, ...clienteRow } = cliente as ClienteRow & { enderecos: EnderecoRow[] }
  const enderecoPrincipal =
    (enderecos ?? []).find((e) => e.principal) ?? (enderecos ?? [])[0] ?? null

  return {
    orcamento,
    itens: itens ?? [],
    cliente: clienteRow,
    enderecoPrincipal,
    empresa: empresaResult.data as EmpresaRow,
  }
}
