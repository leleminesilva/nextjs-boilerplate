'use client'

import { useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import { Upload, Loader2, Globe } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { salvarFavicon } from '../actions/aparencia.actions'

export function FaviconUpload({ faviconAtual }: { faviconAtual: string | null }) {
  const [isPending, startTransition] = useTransition()
  const [preview, setPreview] = useState<string | null>(faviconAtual)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (file.size > 1024 * 1024) {
      setError('Arquivo muito grande. Máximo: 1 MB.')
      return
    }
    setError(null); setSuccess(false)

    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target?.result as string)
    reader.readAsDataURL(file)

    startTransition(async () => {
      const supabase = createClient()
      const ext = file.name.split('.').pop() ?? 'ico'
      const path = `favicon-${Date.now()}.${ext}`

      const { data, error: uploadError } = await supabase.storage
        .from('favicons')
        .upload(path, file, { upsert: true })

      if (uploadError || !data) { setError('Erro ao enviar arquivo.'); return }

      const { data: pub } = supabase.storage.from('favicons').getPublicUrl(data.path)
      const url = pub.publicUrl

      const result = await salvarFavicon(url)
      if ('error' in result) setError(result.error)
      else setSuccess(true)
    })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Favicon</h2>
      <p className="text-xs text-gray-500">Ícone exibido na aba do navegador. ICO, PNG, SVG — máx. 1 MB.</p>

      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
          {preview
            ? <Image src={preview} alt="Favicon" width={32} height={32} className="object-contain" unoptimized />
            : <Globe size={20} className="text-gray-300" />}
        </div>

        <button
          disabled={isPending}
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          {isPending ? 'Enviando...' : 'Selecionar arquivo'}
        </button>
      </div>

      {error   && <p className="text-xs text-red-500">{error}</p>}
      {success && <p className="text-xs text-green-600">Favicon salvo com sucesso.</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/x-icon,image/png,image/svg+xml"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  )
}
