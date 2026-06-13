-- ============================================================
-- Migration 014 — Central de Pendências (idempotente)
-- ============================================================

-- ── 1. TABELA: pendencias ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.pendencias (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id    UUID         NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  tipo          TEXT         NOT NULL CHECK (
                               tipo IN (
                                 'orcamento_aprovado',
                                 'pedido_fabrica',
                                 'material_recebido',
                                 'agendamento_instalacao'
                               )
                             ),
  titulo        TEXT         NOT NULL,
  descricao     TEXT,
  referencia_id UUID,
  resolvida     BOOLEAN      NOT NULL DEFAULT false,
  resolvida_por UUID         REFERENCES public.usuarios(id),
  resolvida_em  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pendencias_empresa_id  ON public.pendencias (empresa_id);
CREATE INDEX IF NOT EXISTS idx_pendencias_resolvida   ON public.pendencias (empresa_id, resolvida);
CREATE INDEX IF NOT EXISTS idx_pendencias_referencia  ON public.pendencias (referencia_id);

-- ── 2. RLS: pendencias ────────────────────────────────────────

ALTER TABLE public.pendencias ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pendencias: select" ON public.pendencias;
CREATE POLICY "pendencias: select"
  ON public.pendencias FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

DROP POLICY IF EXISTS "pendencias: insert" ON public.pendencias;
CREATE POLICY "pendencias: insert"
  ON public.pendencias FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "pendencias: update" ON public.pendencias;
CREATE POLICY "pendencias: update"
  ON public.pendencias FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "pendencias: delete" ON public.pendencias;
CREATE POLICY "pendencias: delete"
  ON public.pendencias FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ── 3. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM   information_schema.tables
WHERE  table_schema = 'public'
  AND  table_name = 'pendencias';
