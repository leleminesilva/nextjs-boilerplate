// SERVER-ONLY — never import this file from a Client Component.
// Safe for: Server Components, Route Handlers, Server Actions.

import { createAdminClient } from '@/lib/supabase/admin'
import type { CargoEnum } from '@/types/supabase'

// Invites a new user to the empresa.
// All metadata goes into `data` (→ raw_user_meta_data) because
// inviteUserByEmail does not support app_metadata directly.
// The trigger handle_new_user() reads from COALESCE(app_meta, user_meta)
// so it works for both invite flow (user_meta) and seed flow (app_meta).
export async function inviteUsuario({
  email,
  nome,
  cargo,
  empresaId,
}: {
  email: string
  nome: string
  cargo: CargoEnum
  empresaId: string
}) {
  const supabase = createAdminClient()

  return supabase.auth.admin.inviteUserByEmail(email, {
    data: { nome, empresa_id: empresaId, cargo },
  })
}
