-- Enums:     000_create_enums.sql
-- Functions: 000b_create_functions.sql

-- ============================================================
-- TABLE: empresas
-- ============================================================
CREATE TABLE public.empresas (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razao_social   TEXT NOT NULL,
  nome_fantasia  TEXT,
  cnpj           TEXT NOT NULL UNIQUE,
  telefone       TEXT,
  email          TEXT,
  plano          public.plano_enum NOT NULL DEFAULT 'basico',
  ativo          BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_empresas_cnpj ON public.empresas (cnpj);

-- ============================================================
-- TRIGGER
-- ============================================================
CREATE TRIGGER trg_empresas_updated_at
  BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- Empresas are managed exclusively by the service role.
-- Regular users may only read their own empresa.
-- ============================================================
ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "empresas: select own empresa"
  ON public.empresas FOR SELECT
  USING (id = public.auth_empresa_id());

CREATE POLICY "empresas: insert via service role only"
  ON public.empresas FOR INSERT
  WITH CHECK (false);

CREATE POLICY "empresas: update via service role only"
  ON public.empresas FOR UPDATE
  USING (false);

CREATE POLICY "empresas: delete via service role only"
  ON public.empresas FOR DELETE
  USING (false);
