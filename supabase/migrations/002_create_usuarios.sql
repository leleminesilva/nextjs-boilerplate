-- Enums:     000_create_enums.sql
-- Functions: 000b_create_functions.sql

-- ============================================================
-- TABLE: usuarios
-- id = auth.users.id (no separate auth_user_id column)
-- FK to empresas (001_create_empresas.sql)
-- ============================================================
CREATE TABLE public.usuarios (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  email      TEXT NOT NULL,
  nome       TEXT NOT NULL,
  cargo      public.cargo_enum NOT NULL,
  ativo      BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_usuarios_empresa_id ON public.usuarios (empresa_id);
CREATE INDEX idx_usuarios_cargo      ON public.usuarios (empresa_id, cargo);

-- ============================================================
-- TRIGGER
-- ============================================================
CREATE TRIGGER trg_usuarios_updated_at
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "usuarios: select within empresa"
  ON public.usuarios FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

CREATE POLICY "usuarios: update own row"
  ON public.usuarios FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND empresa_id = public.auth_empresa_id()
  );

CREATE POLICY "usuarios: insert via service role only"
  ON public.usuarios FOR INSERT
  WITH CHECK (false);

CREATE POLICY "usuarios: delete blocked"
  ON public.usuarios FOR DELETE
  USING (false);
