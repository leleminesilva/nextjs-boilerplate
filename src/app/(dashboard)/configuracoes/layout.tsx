import Link from 'next/link'
import { CONFIG_SUB_ITEMS } from '@/features/configuracoes/types'
import { ConfiguracoesSubmenu } from '@/features/configuracoes/components/ConfiguracoesSubmenu'

export default function ConfiguracoesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <ConfiguracoesSubmenu />
      <div className="flex-1 p-8 overflow-y-auto">
        {children}
      </div>
    </div>
  )
}
