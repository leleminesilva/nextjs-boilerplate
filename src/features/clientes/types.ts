import type { ClienteRow, EnderecoRow, TipoClienteEnum } from '@/types/supabase'

export type { ClienteRow, EnderecoRow, TipoClienteEnum }

export type ClienteComEnderecos = ClienteRow & {
  enderecos: EnderecoRow[]
}

export type ActionResult =
  | { error: string }
  | { success: true; id: string }
  | null
