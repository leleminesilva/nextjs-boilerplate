import { createClient } from '@/lib/supabase/server'
import { getAparenciaConfig } from '@/features/aparencia/services/aparencia.service'
import { TemaSelector }      from '@/features/aparencia/components/TemaSelector'
import { CorSeletor }        from '@/features/aparencia/components/CorSeletor'
import { LogoUpload }        from '@/features/aparencia/components/LogoUpload'
import { FaviconUpload }     from '@/features/aparencia/components/FaviconUpload'
import { AparenciaPreview }  from '@/features/aparencia/components/AparenciaPreview'
import { RestaurarPadraoBtn } from '@/features/aparencia/components/RestaurarPadraoBtn'

export default async function AparenciaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const config = await getAparenciaConfig(user.id)

  const { data: perfil } = await supabase.from('usuarios').select('cargo').eq('id', user.id).single()
  const isAdmin = perfil?.cargo === 'administrador'

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Aparência</h1>
          <p className="text-sm text-gray-500 mt-1">
            Personalize o tema, cores e identidade visual do sistema.
          </p>
        </div>
        <RestaurarPadraoBtn />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <TemaSelector temaAtual={config.tema} />
          {isAdmin && <CorSeletor corAtual={config.corPrimaria} />}
          <AparenciaPreview />
        </div>

        {/* Right column — admin only */}
        {isAdmin && (
          <div className="space-y-6">
            <LogoUpload logoAtual={config.logoUrl} />
            <FaviconUpload faviconAtual={config.faviconUrl} />
          </div>
        )}
      </div>
    </div>
  )
}
