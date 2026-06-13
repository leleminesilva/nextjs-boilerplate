import type { Database } from '@/types/supabase'

export type EmpresaRow = Database['public']['Tables']['empresas']['Row']

export type ActionResult =
  | { success: true }
  | { error: string }
  | null
