import type { CargoEnum } from '@/types/supabase'

export type UsuarioRow = {
  id: string
  empresa_id: string
  email: string
  nome: string
  cargo: CargoEnum
  ativo: boolean
  ultimo_acesso: string | null
  created_at: string
  updated_at: string
}

export type ActionResult =
  | { success: true; id?: string }
  | { error: string }
  | null

export type GetUsuariosParams = {
  search?: string
  cargo?: CargoEnum | ''
  ativo?: boolean
}
