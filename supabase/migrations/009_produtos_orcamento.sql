-- ============================================================
-- Migration 009 — Catálogo de Produtos por m² + campos m²
-- ============================================================

-- ── 1. TABELA: produtos_orcamento ────────────────────────────

CREATE TABLE public.produtos_orcamento (
  id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id   UUID          NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  nome         TEXT          NOT NULL,
  descricao    TEXT,
  valor_m2     NUMERIC(12,2) NOT NULL DEFAULT 0,
  valor_minimo NUMERIC(12,2) NOT NULL DEFAULT 0,
  ativo        BOOLEAN       NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_produtos_orcamento_empresa_id ON public.produtos_orcamento (empresa_id);
CREATE INDEX idx_produtos_orcamento_nome       ON public.produtos_orcamento (empresa_id, nome);
CREATE INDEX idx_produtos_orcamento_ativo      ON public.produtos_orcamento (empresa_id, ativo);

CREATE TRIGGER trg_produtos_orcamento_updated_at
  BEFORE UPDATE ON public.produtos_orcamento
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. ALTER: orcamento_itens — campos m² ────────────────────

ALTER TABLE public.orcamento_itens
  ADD COLUMN produto_orcamento_id UUID    REFERENCES public.produtos_orcamento(id) ON DELETE SET NULL,
  ADD COLUMN largura               NUMERIC(8,3),
  ADD COLUMN altura                NUMERIC(8,3),
  ADD COLUMN area                  NUMERIC(10,4),
  ADD COLUMN valor_m2              NUMERIC(12,2);

CREATE INDEX idx_orcamento_itens_produto_orcamento
  ON public.orcamento_itens (produto_orcamento_id)
  WHERE produto_orcamento_id IS NOT NULL;

-- ── 3. ALTER: orcamentos — instalação + frete ─────────────────

ALTER TABLE public.orcamentos
  ADD COLUMN instalacao NUMERIC(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN frete      NUMERIC(12,2) NOT NULL DEFAULT 0;

-- ── 4. RLS: produtos_orcamento ───────────────────────────────

ALTER TABLE public.produtos_orcamento ENABLE ROW LEVEL SECURITY;

-- Administrador e Gestor: CRUD; Vendedor: somente leitura
CREATE POLICY "produtos_orcamento: select"
  ON public.produtos_orcamento FOR SELECT
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor'));

CREATE POLICY "produtos_orcamento: insert"
  ON public.produtos_orcamento FOR INSERT
  WITH CHECK (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'));

CREATE POLICY "produtos_orcamento: update"
  ON public.produtos_orcamento FOR UPDATE
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'))
  WITH CHECK (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'));

CREATE POLICY "produtos_orcamento: delete"
  ON public.produtos_orcamento FOR DELETE
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'));

-- ── 5. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('produtos_orcamento','orcamentos','orcamento_itens')
ORDER BY table_name;
