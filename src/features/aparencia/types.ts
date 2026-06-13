export type TemaValue = 'light' | 'dark' | 'system'
export type CorPrimaria = 'blue' | 'green' | 'red' | 'purple' | 'orange' | 'gray'

export type AparenciaConfig = {
  tema: TemaValue
  corPrimaria: CorPrimaria
  logoUrl: string | null
  faviconUrl: string | null
}

export type AparenciaResult =
  | { success: true }
  | { error: string }
