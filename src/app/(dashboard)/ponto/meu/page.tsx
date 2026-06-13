import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getPontoHoje, getRegistrosAdicionaisHoje } from '@/features/ponto/services/ponto.service'
import { getJornadaDia } from '@/features/ponto/services/jornada.service'
import { getBancoDeHorasResumo } from '@/features/ponto/services/banco-horas.service'
import { RegistroPontoCard } from '@/features/ponto/components/RegistroPontoCard'
import { LayoutDashboard, FileBarChart2, Wallet } from 'lucide-react'

export default async function MeuPontoPage() {
  const hoje = new Date()
  const diaSemana = hoje.getDay()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [ponto, registrosAdicionais, jornada, banco, perfil] = await Promise.all([
    getPontoHoje(),
    getRegistrosAdicionaisHoje(),
    getJornadaDia(diaSemana),
    getBancoDeHorasResumo(),
    user
      ? supabase.from('usuarios').select('cargo').eq('id', user.id).single().then((r) => r.data)
      : Promise.resolve(null),
  ])

  const isAdmin = perfil?.cargo === 'administrador' || perfil?.cargo === 'gestor'

  const atalhos = [
    ...(isAdmin
      ? [
          {
            label: 'Dashboard RH',
            desc: 'Visão em tempo real da equipe',
            href: '/ponto/dashboard',
            icon: <LayoutDashboard size={20} className="text-blue-500" />,
            bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40',
          },
          {
            label: 'Relatórios',
            desc: 'Espelho de ponto e exportações',
            href: '/ponto/relatorios',
            icon: <FileBarChart2 size={20} className="text-violet-500" />,
            bg: 'bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/40',
          },
        ]
      : []),
    {
      label: 'Banco de Horas',
      desc: 'Meu histórico e saldo acumulado',
      href: '/ponto/historico',
      icon: <Wallet size={20} className="text-emerald-500" />,
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40',
    },
  ]

  return (
    <div className="space-y-4 max-w-xl">
      <RegistroPontoCard
        ponto={ponto}
        registrosAdicionais={registrosAdicionais}
        jornada={jornada}
        banco={banco}
      />

      {/* Acesso rápido */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-5 py-4">
        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">
          Acesso Rápido
        </p>
        <div className="grid grid-cols-1 gap-2">
          {atalhos.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${a.bg}`}
            >
              <div className="shrink-0">{a.icon}</div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{a.label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
