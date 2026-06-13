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
            icon: <LayoutDashboard size={20} className="text-blue-600" />,
            bg: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
          },
          {
            label: 'Relatórios',
            desc: 'Espelho de ponto e exportações',
            href: '/ponto/relatorios',
            icon: <FileBarChart2 size={20} className="text-violet-600" />,
            bg: 'bg-violet-50 border-violet-200 hover:bg-violet-100',
          },
        ]
      : []),
    {
      label: 'Banco de Horas',
      desc: 'Meu histórico e saldo acumulado',
      href: '/ponto/historico',
      icon: <Wallet size={20} className="text-emerald-600" />,
      bg: 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100',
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
      <div className="rounded-xl border border-gray-200 bg-white px-5 py-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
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
                <p className="text-sm font-medium text-gray-900">{a.label}</p>
                <p className="text-xs text-gray-500">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
