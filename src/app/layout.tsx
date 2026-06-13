import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import './globals.css'
import { ThemeScript } from '@/components/ThemeScript'

export const metadata: Metadata = {
  title: 'CRM Demarch',
  description: 'Sistema de gestão para vidraçarias',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Read persisted theme from cookie to avoid flash on SSR
  const cookieStore = await cookies()
  const tema        = cookieStore.get('crm-theme')?.value   ?? 'system'
  const primary     = cookieStore.get('crm-primary')?.value ?? 'blue'

  const isDark = tema === 'dark'
  const dataPrimary = primary !== 'blue' ? primary : undefined

  return (
    <html
      lang="pt-BR"
      className={`h-full antialiased${isDark ? ' dark' : ''}`}
      {...(dataPrimary ? { 'data-primary': dataPrimary } : {})}
      suppressHydrationWarning
    >
      <head>
        {/* Synchronous script — prevents theme flash for system/dynamic preference */}
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  )
}
