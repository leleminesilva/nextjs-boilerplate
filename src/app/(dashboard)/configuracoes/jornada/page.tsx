import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getJornada } from '@/features/ponto/services/jornada.service'
import { JornadaForm } from '@/features/ponto/components/JornadaForm'

export default async function JornadaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  if (!perfil || perfil.cargo !== 'administrador') {
    redirect('/configuracoes')
  }

  const jornada = await getJornada()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Jornada de Trabalho</h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure os horários de entrada e saída por dia da semana.
          Esses horários são usados para calcular atrasos, horas extras e banco de horas.
        </p>
      </div>
      <JornadaForm jornada={jornada} />
    </div>
  )
}
