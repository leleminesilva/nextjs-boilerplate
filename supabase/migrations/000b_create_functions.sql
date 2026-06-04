-- ============================================================
-- CORE AUTH HELPER FUNCTIONS
-- Run after 000_create_enums.sql, before any table migration.
-- ============================================================

-- Returns the empresa_id of the currently authenticated user.
-- Used in all RLS policies for multi-tenant isolation.
--
-- SECURITY DEFINER: bypasses RLS when reading usuarios, preventing
-- infinite recursion (RLS on usuarios would call itself otherwise).
-- SET search_path: prevents search_path injection on SECURITY DEFINER funcs.
CREATE OR REPLACE FUNCTION public.auth_empresa_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT empresa_id
  FROM public.usuarios
  WHERE id = auth.uid()
  LIMIT 1;
$$;

-- Returns the cargo of the currently authenticated user.
-- Used in RLS policies that enforce per-role access rules.
CREATE OR REPLACE FUNCTION public.auth_cargo()
RETURNS public.cargo_enum
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT cargo
  FROM public.usuarios
  WHERE id = auth.uid()
  LIMIT 1;
$$;

-- Reusable updated_at trigger function.
-- Applied to every table that has an updated_at column.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
