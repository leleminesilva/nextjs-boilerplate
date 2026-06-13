import { createClient } from '@/lib/supabase/server'
import { atualizarEmpresa } from '@/features/empresas/actions'
import { EmpresaForm } from '@/features/empresas/components/EmpresaForm'

export default async function EmpresaPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user!.id)
    .single()

  const isAdmin = perfil?.cargo === 'administrador'

  const { data: empresa, error } = await supabase
    .from('empresas')
    .select('*')
    .single()

  if (error || !empresa) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600">Erro ao carregar dados da empresa.</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dados da Empresa</h1>
        <p className="text-sm text-gray-500 mt-1">
          Informações cadastrais e de contato da empresa.
        </p>
        {!isAdmin && (
          <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 inline-block">
            Apenas administradores podem editar estas informações.
          </p>
        )}
      </div>

      <EmpresaForm empresa={empresa} isAdmin={isAdmin} action={atualizarEmpresa} />
    </div>
  )
}
