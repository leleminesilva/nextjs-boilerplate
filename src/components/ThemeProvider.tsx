'use client'

import { useEffect, useRef } from 'react'

interface ThemeProviderProps {
  tema: string        // 'light' | 'dark' | 'system'
  corPrimaria: string // 'blue' | 'green' | 'red' | 'purple' | 'orange' | 'gray'
  faviconUrl?: string | null
  children: React.ReactNode
}

export function ThemeProvider({ tema, corPrimaria, faviconUrl, children }: ThemeProviderProps) {
  const mounted = useRef(false)

  useEffect(() => {
    // Only apply on first mount — after that, TemaSelector owns the DOM.
    // This prevents a server-round-trip from clobbering an in-session change.
    if (mounted.current) return
    mounted.current = true

    const root = document.documentElement

    // If TemaSelector already applied a class (user just clicked), don't override.
    const alreadyDark  = root.classList.contains('dark')
    const alreadyLight = !alreadyDark

    if (tema === 'dark' && !alreadyDark) {
      root.classList.add('dark')
    } else if (tema === 'light' && alreadyDark) {
      root.classList.remove('dark')
    } else if (tema === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark && !alreadyDark) root.classList.add('dark')
      if (!prefersDark && alreadyDark) root.classList.remove('dark')

      // Keep listening for OS changes
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      const handler = (e: MediaQueryListEvent) => {
        if (e.matches) root.classList.add('dark')
        else root.classList.remove('dark')
      }
      mq.addEventListener('change', handler)
      return () => mq.removeEventListener('change', handler)
    }
  }, [tema])

  useEffect(() => {
    const root = document.documentElement
    if (corPrimaria && corPrimaria !== 'blue') {
      root.setAttribute('data-primary', corPrimaria)
    } else {
      root.removeAttribute('data-primary')
    }
  }, [corPrimaria])

  useEffect(() => {
    if (!faviconUrl) return
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = faviconUrl
  }, [faviconUrl])

  return <>{children}</>
}
