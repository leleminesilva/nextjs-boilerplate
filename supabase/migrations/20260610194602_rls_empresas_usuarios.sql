-- ============================================================
-- RLS POLICIES: empresas + usuarios
-- Runs after 002b_create_auth_functions.sql.
--
-- These policies reference public.auth_empresa_id() and
-- public.auth_cargo(), which depend on public.usuarios existing.
-- They were removed from 001 and 002 to break the circular
-- dependency: auth functions → usuarios → auth functions.
-- ============================================================

-- ── empresas: SELECT policy ───────────────────────────────────
-- Moved from 001_create_empresas.sql.
CREATE POLICY "empresas: select own empresa"
  ON public.empresas FOR SELECT
  USING (id = public.auth_empresa_id());

-- ── usuarios: SELECT policy ───────────────────────────────────
-- Moved from 002_create_usuarios.sql.
CREATE POLICY "usuarios: select within empresa"
  ON public.usuarios FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

-- ── usuarios: UPDATE policy ───────────────────────────────────
-- Moved from 002_create_usuarios.sql.
CREATE POLICY "usuarios: update own row"
  ON public.usuarios FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND empresa_id = public.auth_empresa_id()
  );
