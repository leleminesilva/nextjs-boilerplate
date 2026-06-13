import Link from 'next/link'
import { ShieldOff } from 'lucide-react'

export default function AcessoNegadoPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <ShieldOff size={32} className="text-red-500" />
        </div>
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Acesso Negado</h1>
        <p className="mb-8 text-gray-500">
          Você não possui permissão para acessar esta área. Contate o administrador se acredita que isso é um erro.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Voltar ao Dashboard
        </Link>
      </div>
    </div>
  )
}
