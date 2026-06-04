-- ============================================================
-- Migration 005 — Orçamentos + Itens
-- ============================================================

-- ── 1. TABELA: orcamentos ─────────────────────────────────────

CREATE TABLE public.orcamentos (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID    NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  criado_por  UUID    NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
  cliente_id  UUID    NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
  numero      INTEGER NOT NULL,
  status      TEXT    NOT NULL DEFAULT 'rascunho'
              CHECK (status IN ('rascunho','enviado','aprovado','rejeitado','cancelado')),
  subtotal    NUMERIC(12,2) NOT NULL DEFAULT 0,
  desconto    NUMERIC(12,2) NOT NULL DEFAULT 0,
  total       NUMERIC(12,2) NOT NULL DEFAULT 0,
  observacoes TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (empresa_id, numero)
);

CREATE INDEX idx_orcamentos_empresa_id ON public.orcamentos (empresa_id);
CREATE INDEX idx_orcamentos_cliente_id ON public.orcamentos (cliente_id);
CREATE INDEX idx_orcamentos_status     ON public.orcamentos (empresa_id, status);

CREATE TRIGGER trg_orcamentos_updated_at
  BEFORE UPDATE ON public.orcamentos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. TRIGGER: numero sequencial por empresa (começa em 1001) ─

CREATE OR REPLACE FUNCTION public.set_orcamento_numero()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT COALESCE(MAX(numero), 1000) + 1
    INTO NEW.numero
    FROM public.orcamentos
   WHERE empresa_id = NEW.empresa_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orcamentos_numero
  BEFORE INSERT ON public.orcamentos
  FOR EACH ROW EXECUTE FUNCTION public.set_orcamento_numero();

-- ── 3. TABELA: orcamento_itens ────────────────────────────────

CREATE TABLE public.orcamento_itens (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID         NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  orcamento_id    UUID         NOT NULL REFERENCES public.orcamentos(id) ON DELETE CASCADE,
  descricao       TEXT         NOT NULL,
  quantidade      NUMERIC(10,2) NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  valor_unitario  NUMERIC(12,2) NOT NULL DEFAULT 0,
  total           NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_orcamento_itens_orcamento_id ON public.orcamento_itens (orcamento_id);

-- ── 4. RLS: orcamentos ────────────────────────────────────────

ALTER TABLE public.orcamentos ENABLE ROW LEVEL SECURITY;

-- Admin/Gestor veem todos; Vendedor vê os que criou.
CREATE POLICY "orcamentos: select"
  ON public.orcamentos FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid())
    )
  );

CREATE POLICY "orcamentos: insert"
  ON public.orcamentos FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor')
    AND criado_por = auth.uid()
  );

-- Edição permitida para admin/gestor; vendedor só edita rascunho próprio.
CREATE POLICY "orcamentos: update"
  ON public.orcamentos FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid() AND status = 'rascunho')
    )
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid() AND status = 'rascunho')
    )
  );

CREATE POLICY "orcamentos: delete"
  ON public.orcamentos FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ── 5. RLS: orcamento_itens ───────────────────────────────────

ALTER TABLE public.orcamento_itens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "orcamento_itens: select"
  ON public.orcamento_itens FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

CREATE POLICY "orcamento_itens: insert"
  ON public.orcamento_itens FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor')
  );

CREATE POLICY "orcamento_itens: update"
  ON public.orcamento_itens FOR UPDATE
  USING (empresa_id = public.auth_empresa_id())
  WITH CHECK (empresa_id = public.auth_empresa_id());

CREATE POLICY "orcamento_itens: delete"
  ON public.orcamento_itens FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor')
  );

-- ── 6. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('orcamentos','orcamento_itens')
ORDER BY table_name;
