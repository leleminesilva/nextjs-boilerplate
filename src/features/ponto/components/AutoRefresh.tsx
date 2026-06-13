'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'

interface Props {
  intervalMs?: number
}

export function AutoRefresh({ intervalMs = 30000 }: Props) {
  const router = useRouter()
  const fmt = () =>
    new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())

  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<string>(fmt)
  const [countdown, setCountdown] = useState(Math.floor(intervalMs / 1000))

  useEffect(() => {
    const refreshId = setInterval(() => {
      router.refresh()
      setUltimaAtualizacao(
        new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())
      )
      setCountdown(Math.floor(intervalMs / 1000))
    }, intervalMs)

    const countdownId = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? Math.floor(intervalMs / 1000) : prev - 1))
    }, 1000)

    return () => {
      clearInterval(refreshId)
      clearInterval(countdownId)
    }
  }, [router, intervalMs])

  return (
    <div className="flex items-center gap-2 text-xs text-gray-400">
      <RefreshCw size={11} className="animate-pulse text-green-400" />
      <span>Atualizado às {ultimaAtualizacao}</span>
      <span className="text-gray-300">·</span>
      <span>próxima em {countdown}s</span>
    </div>
  )
}
