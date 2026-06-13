-- ============================================================
-- Migration: usuarios update
-- 1. Add new cargo values: gerente, operacional
-- 2. Add ultimo_acesso column to usuarios
-- 3. Add RLS policy: admin can update any user in their empresa
-- ============================================================

-- ADD NEW CARGO VALUES
-- Note: ALTER TYPE ADD VALUE cannot run inside a transaction block.
-- Supabase migrations run each file outside a transaction by default.
ALTER TYPE public.cargo_enum ADD VALUE IF NOT EXISTS 'gerente';
ALTER TYPE public.cargo_enum ADD VALUE IF NOT EXISTS 'operacional';

-- ADD COLUMN ultimo_acesso
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS ultimo_acesso TIMESTAMPTZ;

-- RLS POLICY: admin can update any user in their empresa
-- (existing policy only allows self-update)
CREATE POLICY "usuarios: admin update any in empresa"
  ON public.usuarios FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
  );
