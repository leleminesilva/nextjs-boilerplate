import type { CargoEnum } from '@/types/supabase'

export type EquipeComDetalhes = {
  id: string
  empresa_id: string
  nome: string
  responsavel_id: string | null
  ativo: boolean
  created_at: string
  updated_at: string
  responsavel: { id: string; nome: string } | null
  membros_count: number
}

export type EquipeDetalhe = {
  id: string
  empresa_id: string
  nome: string
  responsavel_id: string | null
  ativo: boolean
  created_at: string
  updated_at: string
  responsavel: { id: string; nome: string } | null
}

export type MembroComUsuario = {
  id: string
  equipe_id: string
  usuario_id: string
  empresa_id: string
  created_at: string
  usuario: { id: string; nome: string; cargo: CargoEnum }
}

export type UsuarioParaSelect = {
  id: string
  nome: string
  cargo: CargoEnum
}

export type ActionResult =
  | { success: true; id?: string }
  | { error: string }
  | null
