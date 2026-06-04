-- ============================================================
-- Migration 006 — Agenda (Compromissos)
-- Substitui 006_compromissos.sql se já tiver sido executada.
-- ============================================================

-- Remove versão anterior se existir
DROP TABLE IF EXISTS public.compromissos CASCADE;

-- ── 1. TABELA: compromissos ───────────────────────────────────

CREATE TABLE public.compromissos (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID        NOT NULL REFERENCES public.empresas(id)  ON DELETE RESTRICT,
  cliente_id  UUID        NOT NULL REFERENCES public.clientes(id)  ON DELETE RESTRICT,
  criado_por  UUID        NOT NULL REFERENCES public.usuarios(id)  ON DELETE RESTRICT,
  titulo      TEXT        NOT NULL,
  descricao   TEXT,
  data_hora   TIMESTAMPTZ NOT NULL,
  status      TEXT        NOT NULL DEFAULT 'agendado'
              CHECK (status IN ('agendado','concluido','cancelado')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── 2. ÍNDICES ────────────────────────────────────────────────

CREATE INDEX idx_compromissos_empresa_id ON public.compromissos (empresa_id);
CREATE INDEX idx_compromissos_cliente_id ON public.compromissos (cliente_id);
CREATE INDEX idx_compromissos_criado_por ON public.compromissos (criado_por);
CREATE INDEX idx_compromissos_data_hora  ON public.compromissos (empresa_id, data_hora);
CREATE INDEX idx_compromissos_status     ON public.compromissos (empresa_id, status);

-- ── 3. TRIGGER: updated_at ────────────────────────────────────

CREATE TRIGGER trg_compromissos_updated_at
  BEFORE UPDATE ON public.compromissos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 4. RLS ────────────────────────────────────────────────────

ALTER TABLE public.compromissos ENABLE ROW LEVEL SECURITY;

-- Administrador: vê todos da empresa.
-- Gestor: vê todos da empresa.
-- Vendedor: vê apenas os próprios.
CREATE POLICY "compromissos: select"
  ON public.compromissos FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid())
    )
  );

CREATE POLICY "compromissos: insert"
  ON public.compromissos FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor')
    AND criado_por = auth.uid()
  );

-- Administrador/Gestor editam qualquer. Vendedor edita apenas os seus.
CREATE POLICY "compromissos: update"
  ON public.compromissos FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid())
    )
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid())
    )
  );

-- Apenas administrador/gestor excluem.
CREATE POLICY "compromissos: delete"
  ON public.compromissos FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

-- ── 5. VERIFICAÇÃO ───────────────────────────────────────────

SELECT
  c.table_name,
  c.column_name,
  c.data_type,
  c.is_nullable
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.table_name   = 'compromissos'
ORDER BY c.ordinal_position;
