-- ============================================================
-- Migration 007 — Financeiro (Lançamentos)
-- ============================================================

-- ── 1. TABELA: lancamentos ────────────────────────────────────

CREATE TABLE public.lancamentos (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id     UUID          NOT NULL REFERENCES public.empresas(id)  ON DELETE RESTRICT,
  criado_por     UUID          NOT NULL REFERENCES public.usuarios(id)  ON DELETE RESTRICT,
  tipo           TEXT          NOT NULL CHECK (tipo IN ('receita','despesa')),
  cliente_id     UUID          REFERENCES public.clientes(id)           ON DELETE SET NULL,
  descricao      TEXT          NOT NULL,
  valor          NUMERIC(12,2) NOT NULL CHECK (valor > 0),
  vencimento     DATE          NOT NULL,
  data_pagamento DATE,
  status         TEXT          NOT NULL DEFAULT 'aberto'
                 CHECK (status IN ('aberto','pago','cancelado')),
  observacoes    TEXT,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ── 2. ÍNDICES ────────────────────────────────────────────────

CREATE INDEX idx_lancamentos_empresa_id  ON public.lancamentos (empresa_id);
CREATE INDEX idx_lancamentos_tipo        ON public.lancamentos (empresa_id, tipo);
CREATE INDEX idx_lancamentos_status      ON public.lancamentos (empresa_id, status);
CREATE INDEX idx_lancamentos_vencimento  ON public.lancamentos (empresa_id, vencimento);
CREATE INDEX idx_lancamentos_cliente_id  ON public.lancamentos (cliente_id);

-- ── 3. TRIGGER: updated_at ────────────────────────────────────

CREATE TRIGGER trg_lancamentos_updated_at
  BEFORE UPDATE ON public.lancamentos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 4. RLS ────────────────────────────────────────────────────

ALTER TABLE public.lancamentos ENABLE ROW LEVEL SECURITY;

-- Administrador, Gestor e Financeiro veem todos os lançamentos da empresa.
CREATE POLICY "lancamentos: select"
  ON public.lancamentos FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','financeiro')
  );

CREATE POLICY "lancamentos: insert"
  ON public.lancamentos FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','financeiro')
    AND criado_por = auth.uid()
  );

CREATE POLICY "lancamentos: update"
  ON public.lancamentos FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','financeiro')
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','financeiro')
  );

CREATE POLICY "lancamentos: delete"
  ON public.lancamentos FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

-- ── 5. VERIFICAÇÃO ───────────────────────────────────────────

SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'lancamentos'
ORDER BY ordinal_position;
