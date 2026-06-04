-- ============================================================
-- Migration 006 — Compromissos (Agenda)
-- ============================================================

-- ── 1. TABELA: compromissos ───────────────────────────────────

CREATE TABLE public.compromissos (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID        NOT NULL REFERENCES public.empresas(id)  ON DELETE RESTRICT,
  criado_por  UUID        NOT NULL REFERENCES public.usuarios(id)  ON DELETE RESTRICT,
  cliente_id  UUID        REFERENCES public.clientes(id)           ON DELETE SET NULL,
  tipo        TEXT        NOT NULL DEFAULT 'visita_comercial'
              CHECK (tipo IN ('medicao','instalacao','assistencia_tecnica','retorno','entrega','visita_comercial')),
  titulo      TEXT        NOT NULL,
  descricao   TEXT,
  data_hora   TIMESTAMPTZ NOT NULL,
  duracao_min INTEGER     NOT NULL DEFAULT 60 CHECK (duracao_min > 0),
  status      TEXT        NOT NULL DEFAULT 'agendado'
              CHECK (status IN ('agendado','concluido','cancelado')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_compromissos_empresa_id ON public.compromissos (empresa_id);
CREATE INDEX idx_compromissos_cliente_id ON public.compromissos (cliente_id);
CREATE INDEX idx_compromissos_data_hora  ON public.compromissos (empresa_id, data_hora);

CREATE TRIGGER trg_compromissos_updated_at
  BEFORE UPDATE ON public.compromissos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. RLS: compromissos ──────────────────────────────────────

ALTER TABLE public.compromissos ENABLE ROW LEVEL SECURITY;

-- Admin/Gestor veem todos. Vendedor/Montador veem os que criaram.
CREATE POLICY "compromissos: select"
  ON public.compromissos FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() IN ('vendedor','montador') AND criado_por = auth.uid())
    )
  );

CREATE POLICY "compromissos: insert"
  ON public.compromissos FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor','montador')
    AND criado_por = auth.uid()
  );

-- Admin/Gestor editam qualquer. Vendedor/Montador editam só os seus.
CREATE POLICY "compromissos: update"
  ON public.compromissos FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() IN ('vendedor','montador') AND criado_por = auth.uid())
    )
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() IN ('vendedor','montador') AND criado_por = auth.uid())
    )
  );

-- Somente admin/gestor excluem.
CREATE POLICY "compromissos: delete"
  ON public.compromissos FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

-- ── 3. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'compromissos';
