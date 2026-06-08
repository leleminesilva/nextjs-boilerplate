-- ============================================================
-- Migration 015 — Pedidos para Fábrica (idempotente)
-- ============================================================

-- ── 1. TABELAS ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.pedidos_fabrica (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id       UUID        NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  numero           INTEGER     NOT NULL,
  ordem_servico_id UUID        NOT NULL REFERENCES public.ordens_servico(id) ON DELETE CASCADE,
  fornecedor       TEXT        NOT NULL,
  status           TEXT        NOT NULL DEFAULT 'aguardando_envio'
                               CHECK (status IN (
                                 'aguardando_envio',
                                 'enviado',
                                 'em_producao',
                                 'pronto',
                                 'recebido',
                                 'cancelado'
                               )),
  observacoes      TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pedidos_fabrica_itens (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id   UUID        NOT NULL REFERENCES public.pedidos_fabrica(id) ON DELETE CASCADE,
  descricao   TEXT        NOT NULL,
  largura     NUMERIC(10,2),
  altura      NUMERIC(10,2),
  area        NUMERIC(10,2),
  quantidade  INTEGER     NOT NULL DEFAULT 1,
  observacoes TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── 2. AUTO-NUMERAÇÃO ────────────────────────────────────────

CREATE SEQUENCE IF NOT EXISTS public.pedidos_fabrica_numero_seq;

CREATE OR REPLACE FUNCTION public.next_pedido_fabrica_numero(p_empresa_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_max INTEGER;
BEGIN
  SELECT COALESCE(MAX(numero), 0)
    INTO v_max
    FROM public.pedidos_fabrica
   WHERE empresa_id = p_empresa_id;
  RETURN v_max + 1;
END;
$$;

-- ── 3. ÍNDICES ───────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_pedidos_fabrica_empresa_id       ON public.pedidos_fabrica (empresa_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_fabrica_os               ON public.pedidos_fabrica (ordem_servico_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_fabrica_status           ON public.pedidos_fabrica (empresa_id, status);
CREATE INDEX IF NOT EXISTS idx_pedidos_fabrica_itens_pedido_id  ON public.pedidos_fabrica_itens (pedido_id);

-- ── 4. RLS: pedidos_fabrica ──────────────────────────────────

ALTER TABLE public.pedidos_fabrica ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pedidos_fabrica: select"  ON public.pedidos_fabrica;
CREATE POLICY "pedidos_fabrica: select"
  ON public.pedidos_fabrica FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

DROP POLICY IF EXISTS "pedidos_fabrica: insert"  ON public.pedidos_fabrica;
CREATE POLICY "pedidos_fabrica: insert"
  ON public.pedidos_fabrica FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "pedidos_fabrica: update"  ON public.pedidos_fabrica;
CREATE POLICY "pedidos_fabrica: update"
  ON public.pedidos_fabrica FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "pedidos_fabrica: delete"  ON public.pedidos_fabrica;
CREATE POLICY "pedidos_fabrica: delete"
  ON public.pedidos_fabrica FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ── 5. RLS: pedidos_fabrica_itens ───────────────────────────

ALTER TABLE public.pedidos_fabrica_itens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pedidos_fabrica_itens: select" ON public.pedidos_fabrica_itens;
CREATE POLICY "pedidos_fabrica_itens: select"
  ON public.pedidos_fabrica_itens FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.pedidos_fabrica pf
       WHERE pf.id = pedido_id
         AND pf.empresa_id = public.auth_empresa_id()
    )
  );

DROP POLICY IF EXISTS "pedidos_fabrica_itens: insert" ON public.pedidos_fabrica_itens;
CREATE POLICY "pedidos_fabrica_itens: insert"
  ON public.pedidos_fabrica_itens FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.pedidos_fabrica pf
       WHERE pf.id = pedido_id
         AND pf.empresa_id = public.auth_empresa_id()
    )
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "pedidos_fabrica_itens: delete" ON public.pedidos_fabrica_itens;
CREATE POLICY "pedidos_fabrica_itens: delete"
  ON public.pedidos_fabrica_itens FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.pedidos_fabrica pf
       WHERE pf.id = pedido_id
         AND pf.empresa_id = public.auth_empresa_id()
    )
    AND public.auth_cargo() IN ('administrador','gestor')
  );

-- ── 6. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM   information_schema.tables
WHERE  table_schema = 'public'
  AND  table_name IN ('pedidos_fabrica', 'pedidos_fabrica_itens');
