'use client'

import { useRef, useState, useTransition } from 'react'
import Image from 'next/image'
import { Upload, X, Loader2, ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { salvarLogo } from '../actions/aparencia.actions'

interface LogoUploadProps {
  logoAtual: string | null
}

export function LogoUpload({ logoAtual }: LogoUploadProps) {
  const [isPending, startTransition] = useTransition()
  const [preview, setPreview] = useState<string | null>(logoAtual)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Formato inválido. Use PNG, JPG, SVG ou WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Arquivo muito grande. Máximo: 5 MB.')
      return
    }

    setError(null)
    setSuccess(false)

    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target?.result as string)
    reader.readAsDataURL(file)

    startTransition(async () => {
      const supabase = createClient()
      const ext = file.name.split('.').pop() ?? 'png'
      const path = `logo-${Date.now()}.${ext}`

      const { data, error: uploadError } = await supabase.storage
        .from('logos')
        .upload(path, file, { upsert: true })

      if (uploadError || !data) {
        setError('Erro ao enviar arquivo. Tente novamente.')
        return
      }

      const { data: urlData } = supabase.storage.from('logos').getPublicUrl(data.path)
      const url = urlData.publicUrl
      const result = await salvarLogo(url)

      if ('error' in result) {
        setError(result.error)
      } else {
        setSuccess(true)
      }
    })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Logo da Empresa</h2>
      <p className="text-xs text-gray-500">Exibido na sidebar, PDFs e relatórios. PNG, JPG, SVG — máx. 5 MB.</p>

      <div className="flex items-center gap-4">
        {/* Preview */}
        <div className="h-20 w-20 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
          {preview ? (
            <Image src={preview} alt="Logo" width={80} height={80} className="object-contain h-full w-full p-1" unoptimized />
          ) : (
            <ImageIcon size={28} className="text-gray-300" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <button
            disabled={isPending}
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            {isPending ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {isPending ? 'Enviando...' : 'Selecionar arquivo'}
          </button>

          {preview && !isPending && (
            <button
              onClick={() => { setPreview(null); setSuccess(false) }}
              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
            >
              <X size={12} /> Remover
            </button>
          )}
        </div>
      </div>

      {error   && <p className="text-xs text-red-500">{error}</p>}
      {success && <p className="text-xs text-green-600">Logo salvo com sucesso.</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  )
}
