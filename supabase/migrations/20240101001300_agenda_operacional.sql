-- ============================================================
-- Migration 013 — Agenda Operacional e Equipes (idempotente)
-- ============================================================

-- ── 1. TABELA: equipes ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipes (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID         NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  nome       TEXT         NOT NULL,
  ativo      BOOLEAN      NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_equipes_empresa_id ON public.equipes (empresa_id);

DROP TRIGGER IF EXISTS trg_equipes_updated_at ON public.equipes;
CREATE TRIGGER trg_equipes_updated_at
  BEFORE UPDATE ON public.equipes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. TABELA: equipes_membros ────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipes_membros (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID         NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  equipe_id  UUID         NOT NULL REFERENCES public.equipes(id)  ON DELETE CASCADE,
  usuario_id UUID         NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
  UNIQUE (equipe_id, usuario_id)
);

CREATE INDEX IF NOT EXISTS idx_equipes_membros_equipe_id   ON public.equipes_membros (equipe_id);
CREATE INDEX IF NOT EXISTS idx_equipes_membros_usuario_id  ON public.equipes_membros (usuario_id);

-- ── 3. COLUNAS NOVAS em ordens_servico ───────────────────────
-- data_instalacao DATE já existe — NÃO adicionar novamente

ALTER TABLE public.ordens_servico
  ADD COLUMN IF NOT EXISTS hora_inicio TIME,
  ADD COLUMN IF NOT EXISTS hora_fim    TIME,
  ADD COLUMN IF NOT EXISTS equipe_id   UUID REFERENCES public.equipes(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_os_equipe_id ON public.ordens_servico (equipe_id);

-- ── 4. FUNÇÃO: verificar conflito de horário ──────────────────

CREATE OR REPLACE FUNCTION public.verificar_conflito_equipe(
  p_equipe_id UUID,
  p_data      DATE,
  p_inicio    TIME,
  p_fim       TIME,
  p_os_id     UUID DEFAULT NULL
)
RETURNS TABLE (os_id UUID, numero INTEGER, hora_inicio TIME, hora_fim TIME)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, numero, hora_inicio, hora_fim
  FROM   public.ordens_servico
  WHERE  equipe_id       = p_equipe_id
    AND  data_instalacao = p_data
    AND  (p_os_id IS NULL OR id != p_os_id)
    AND  status          NOT IN ('cancelada')
    AND  hora_inicio     IS NOT NULL
    AND  hora_fim        IS NOT NULL
    AND  (hora_inicio < p_fim AND hora_fim > p_inicio);
$$;

GRANT EXECUTE ON FUNCTION public.verificar_conflito_equipe TO authenticated;

-- ── 5. RLS: equipes ───────────────────────────────────────────

ALTER TABLE public.equipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "equipes: select" ON public.equipes;
CREATE POLICY "equipes: select"
  ON public.equipes FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','montador')
  );

DROP POLICY IF EXISTS "equipes: insert" ON public.equipes;
CREATE POLICY "equipes: insert"
  ON public.equipes FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "equipes: update" ON public.equipes;
CREATE POLICY "equipes: update"
  ON public.equipes FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "equipes: delete" ON public.equipes;
CREATE POLICY "equipes: delete"
  ON public.equipes FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ── 6. RLS: equipes_membros ───────────────────────────────────

ALTER TABLE public.equipes_membros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "equipes_membros: select" ON public.equipes_membros;
CREATE POLICY "equipes_membros: select"
  ON public.equipes_membros FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','montador')
  );

DROP POLICY IF EXISTS "equipes_membros: insert" ON public.equipes_membros;
CREATE POLICY "equipes_membros: insert"
  ON public.equipes_membros FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "equipes_membros: delete" ON public.equipes_membros;
CREATE POLICY "equipes_membros: delete"
  ON public.equipes_membros FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

-- ── 7. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM   information_schema.tables
WHERE  table_schema = 'public'
  AND  table_name IN ('equipes','equipes_membros')
ORDER  BY table_name;

SELECT column_name
FROM   information_schema.columns
WHERE  table_schema = 'public'
  AND  table_name   = 'ordens_servico'
  AND  column_name IN ('hora_inicio','hora_fim','equipe_id')
ORDER  BY column_name;
