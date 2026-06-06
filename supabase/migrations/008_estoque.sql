-- ============================================================
-- Migration 008 — Estoque (Produtos + Movimentações)
-- ============================================================

-- ── 1. TABELA: produtos ───────────────────────────────────────

CREATE TABLE public.produtos (
  id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID          NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  nome            TEXT          NOT NULL,
  descricao       TEXT,
  unidade         TEXT          NOT NULL DEFAULT 'un',
  estoque_atual   NUMERIC(10,2) NOT NULL DEFAULT 0,
  estoque_minimo  NUMERIC(10,2) NOT NULL DEFAULT 0,
  valor_custo     NUMERIC(12,2) NOT NULL DEFAULT 0,
  valor_venda     NUMERIC(12,2) NOT NULL DEFAULT 0,
  ativo           BOOLEAN       NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_produtos_empresa_id ON public.produtos (empresa_id);
CREATE INDEX idx_produtos_nome       ON public.produtos (empresa_id, nome);
CREATE INDEX idx_produtos_ativo      ON public.produtos (empresa_id, ativo);

CREATE TRIGGER trg_produtos_updated_at
  BEFORE UPDATE ON public.produtos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. TABELA: movimentacoes_estoque ─────────────────────────

CREATE TABLE public.movimentacoes_estoque (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID          NOT NULL REFERENCES public.empresas(id)  ON DELETE RESTRICT,
  produto_id  UUID          NOT NULL REFERENCES public.produtos(id)  ON DELETE RESTRICT,
  criado_por  UUID          NOT NULL REFERENCES public.usuarios(id)  ON DELETE RESTRICT,
  tipo        TEXT          NOT NULL CHECK (tipo IN ('entrada','saida','ajuste')),
  quantidade  NUMERIC(10,2) NOT NULL CHECK (quantidade > 0),
  observacao  TEXT,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_movimentacoes_empresa_id ON public.movimentacoes_estoque (empresa_id);
CREATE INDEX idx_movimentacoes_produto_id ON public.movimentacoes_estoque (produto_id);
CREATE INDEX idx_movimentacoes_tipo       ON public.movimentacoes_estoque (empresa_id, tipo);

-- ── 3. TRIGGER: atualizar estoque_atual ──────────────────────

CREATE OR REPLACE FUNCTION public.atualizar_estoque()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.tipo = 'entrada' THEN
    UPDATE public.produtos
    SET estoque_atual = estoque_atual + NEW.quantidade
    WHERE id = NEW.produto_id;
  ELSIF NEW.tipo = 'saida' THEN
    UPDATE public.produtos
    SET estoque_atual = GREATEST(0, estoque_atual - NEW.quantidade)
    WHERE id = NEW.produto_id;
  ELSIF NEW.tipo = 'ajuste' THEN
    -- Ajuste substitui o valor atual pelo informado
    UPDATE public.produtos
    SET estoque_atual = NEW.quantidade
    WHERE id = NEW.produto_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_atualizar_estoque
  AFTER INSERT ON public.movimentacoes_estoque
  FOR EACH ROW EXECUTE FUNCTION public.atualizar_estoque();

-- ── 4. RLS: produtos ─────────────────────────────────────────

ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "produtos: select"
  ON public.produtos FOR SELECT
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','estoquista'));

CREATE POLICY "produtos: insert"
  ON public.produtos FOR INSERT
  WITH CHECK (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'));

CREATE POLICY "produtos: update"
  ON public.produtos FOR UPDATE
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'))
  WITH CHECK (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'));

CREATE POLICY "produtos: delete"
  ON public.produtos FOR DELETE
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador');

-- ── 5. RLS: movimentacoes_estoque ────────────────────────────

ALTER TABLE public.movimentacoes_estoque ENABLE ROW LEVEL SECURITY;

CREATE POLICY "movimentacoes: select"
  ON public.movimentacoes_estoque FOR SELECT
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','estoquista'));

-- Estoquista pode registrar movimentações, mas não editar/excluir.
CREATE POLICY "movimentacoes: insert"
  ON public.movimentacoes_estoque FOR INSERT
  WITH CHECK (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','estoquista')
    AND criado_por = auth.uid());

CREATE POLICY "movimentacoes: delete"
  ON public.movimentacoes_estoque FOR DELETE
  USING (empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor'));

-- ── 6. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('produtos','movimentacoes_estoque')
ORDER BY table_name;
