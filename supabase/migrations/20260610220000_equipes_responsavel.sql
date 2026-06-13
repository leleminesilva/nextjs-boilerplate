-- Add responsavel_id to equipes
ALTER TABLE equipes
  ADD COLUMN IF NOT EXISTS responsavel_id UUID
    REFERENCES usuarios(id) ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE equipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipes_membros ENABLE ROW LEVEL SECURITY;

-- ── Equipes: company-scoped policies ──────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes' AND policyname = 'equipes: select empresa'
  ) THEN
    CREATE POLICY "equipes: select empresa"
      ON equipes FOR SELECT
      USING (empresa_id = auth_empresa_id());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes' AND policyname = 'equipes: insert empresa'
  ) THEN
    CREATE POLICY "equipes: insert empresa"
      ON equipes FOR INSERT
      WITH CHECK (empresa_id = auth_empresa_id());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes' AND policyname = 'equipes: update empresa'
  ) THEN
    CREATE POLICY "equipes: update empresa"
      ON equipes FOR UPDATE
      USING (empresa_id = auth_empresa_id());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes' AND policyname = 'equipes: delete empresa'
  ) THEN
    CREATE POLICY "equipes: delete empresa"
      ON equipes FOR DELETE
      USING (empresa_id = auth_empresa_id());
  END IF;
END $$;

-- ── Equipes membros: company-scoped policies ──────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes_membros' AND policyname = 'equipes_membros: select empresa'
  ) THEN
    CREATE POLICY "equipes_membros: select empresa"
      ON equipes_membros FOR SELECT
      USING (empresa_id = auth_empresa_id());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes_membros' AND policyname = 'equipes_membros: insert empresa'
  ) THEN
    CREATE POLICY "equipes_membros: insert empresa"
      ON equipes_membros FOR INSERT
      WITH CHECK (empresa_id = auth_empresa_id());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'equipes_membros' AND policyname = 'equipes_membros: delete empresa'
  ) THEN
    CREATE POLICY "equipes_membros: delete empresa"
      ON equipes_membros FOR DELETE
      USING (empresa_id = auth_empresa_id());
  END IF;
END $$;

-- ── Integração futura ─────────────────────────────────────────
-- ordens_servico.equipe_id já existe (criado no schema inicial).
-- agenda.equipe_id e instalacoes.equipe_id serão adicionados
-- quando esses módulos forem implementados.
