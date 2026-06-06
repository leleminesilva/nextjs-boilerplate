-- ============================================================
-- Migration 012 — Ordens de Serviço (idempotente)
-- ============================================================

-- ── 1. TABELA: ordens_servico ─────────────────────────────────

CREATE TABLE IF NOT EXISTS public.ordens_servico (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID         NOT NULL REFERENCES public.empresas(id)  ON DELETE RESTRICT,
  numero          INTEGER      NOT NULL,
  orcamento_id    UUID         REFERENCES public.orcamentos(id)         ON DELETE SET NULL,
  cliente_id      UUID         NOT NULL REFERENCES public.clientes(id)  ON DELETE RESTRICT,
  status          TEXT         NOT NULL DEFAULT 'aberta'
                               CHECK (status IN (
                                 'aberta','agendada','em_execucao',
                                 'pronta_para_saida','concluida','cancelada'
                               )),
  data_instalacao DATE,
  observacoes     TEXT,
  concluida_por   UUID         REFERENCES public.usuarios(id),
  concluida_em    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Constraints de unicidade (idempotentes via DO block)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'ordens_servico_empresa_id_numero_key'
      AND conrelid = 'public.ordens_servico'::regclass
  ) THEN
    ALTER TABLE public.ordens_servico ADD UNIQUE (empresa_id, numero);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_os_orcamento'
      AND conrelid = 'public.ordens_servico'::regclass
  ) THEN
    ALTER TABLE public.ordens_servico
      ADD CONSTRAINT uq_os_orcamento UNIQUE (orcamento_id);
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_os_empresa_id   ON public.ordens_servico (empresa_id);
CREATE INDEX IF NOT EXISTS idx_os_cliente_id   ON public.ordens_servico (cliente_id);
CREATE INDEX IF NOT EXISTS idx_os_status       ON public.ordens_servico (empresa_id, status);
CREATE INDEX IF NOT EXISTS idx_os_orcamento_id ON public.ordens_servico (orcamento_id);

DROP TRIGGER IF EXISTS trg_ordens_servico_updated_at ON public.ordens_servico;
CREATE TRIGGER trg_ordens_servico_updated_at
  BEFORE UPDATE ON public.ordens_servico
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. TRIGGER: numero sequencial por empresa (começa em 1) ───

CREATE OR REPLACE FUNCTION public.set_os_numero()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT COALESCE(MAX(numero), 0) + 1
    INTO NEW.numero
    FROM public.ordens_servico
   WHERE empresa_id = NEW.empresa_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ordens_servico_numero ON public.ordens_servico;
CREATE TRIGGER trg_ordens_servico_numero
  BEFORE INSERT ON public.ordens_servico
  FOR EACH ROW EXECUTE FUNCTION public.set_os_numero();

-- ── 3. TABELA: ordens_servico_itens ──────────────────────────

CREATE TABLE IF NOT EXISTS public.ordens_servico_itens (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  ordem_servico_id  UUID          NOT NULL REFERENCES public.ordens_servico(id) ON DELETE CASCADE,
  descricao         TEXT          NOT NULL,
  largura           NUMERIC(10,2),
  altura            NUMERIC(10,2),
  area              NUMERIC(10,4),
  quantidade        INTEGER       NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_os_itens_os_id ON public.ordens_servico_itens (ordem_servico_id);

-- ── 4. TABELA: ordens_servico_materiais ──────────────────────

CREATE TABLE IF NOT EXISTS public.ordens_servico_materiais (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  ordem_servico_id  UUID          NOT NULL REFERENCES public.ordens_servico(id) ON DELETE CASCADE,
  produto_id        UUID          NOT NULL REFERENCES public.produtos(id)        ON DELETE RESTRICT,
  quantidade        NUMERIC(10,2) NOT NULL CHECK (quantidade > 0),
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_os_materiais_os_id      ON public.ordens_servico_materiais (ordem_servico_id);
CREATE INDEX IF NOT EXISTS idx_os_materiais_produto_id ON public.ordens_servico_materiais (produto_id);

-- ── 5. FUNÇÃO RPC: concluir OS com transação atômica ─────────

CREATE OR REPLACE FUNCTION public.concluir_os(p_os_id UUID, p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_os  RECORD;
  v_mat RECORD;
BEGIN
  -- Verifica permissão
  IF public.auth_cargo() NOT IN ('administrador', 'gestor', 'montador') THEN
    RAISE EXCEPTION 'Sem permissao para concluir OS';
  END IF;

  -- Busca e trava o registro para evitar race condition
  SELECT * INTO v_os
  FROM public.ordens_servico
  WHERE id = p_os_id
  FOR UPDATE;

  IF v_os IS NULL THEN
    RAISE EXCEPTION 'OS nao encontrada';
  END IF;

  -- Valida que pertence à empresa do usuário
  IF v_os.empresa_id != public.auth_empresa_id() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  -- Valida estado correto
  IF v_os.status != 'pronta_para_saida' THEN
    RAISE EXCEPTION 'OS nao esta em pronta_para_saida (status atual: %)', v_os.status;
  END IF;

  -- Valida estoque de TODOS os materiais antes de qualquer movimentação
  FOR v_mat IN
    SELECT m.produto_id, m.quantidade, p.estoque_atual, p.nome
    FROM   public.ordens_servico_materiais m
    JOIN   public.produtos p ON p.id = m.produto_id
    WHERE  m.ordem_servico_id = p_os_id
  LOOP
    IF v_mat.estoque_atual < v_mat.quantidade THEN
      RAISE EXCEPTION 'Estoque insuficiente para %. Necessario: %. Disponivel: %',
        v_mat.nome,
        v_mat.quantidade,
        v_mat.estoque_atual;
    END IF;
  END LOOP;

  -- Cria movimentações de saída (trigger trg_atualizar_estoque cuida do estoque_atual)
  INSERT INTO public.movimentacoes_estoque
    (empresa_id, produto_id, criado_por, tipo, quantidade, observacao)
  SELECT
    v_os.empresa_id,
    m.produto_id,
    p_user_id,
    'saida',
    m.quantidade,
    'Baixa automatica OS #' || LPAD(v_os.numero::TEXT, 6, '0')
  FROM public.ordens_servico_materiais m
  WHERE m.ordem_servico_id = p_os_id;

  -- Conclui a OS
  UPDATE public.ordens_servico
  SET
    status        = 'concluida',
    concluida_por = p_user_id,
    concluida_em  = NOW(),
    updated_at    = NOW()
  WHERE id = p_os_id;

END;
$$;

GRANT EXECUTE ON FUNCTION public.concluir_os TO authenticated;

-- ── 6. RLS: ordens_servico ────────────────────────────────────

ALTER TABLE public.ordens_servico ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "os: select" ON public.ordens_servico;
CREATE POLICY "os: select"
  ON public.ordens_servico FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor','montador')
  );

DROP POLICY IF EXISTS "os: insert" ON public.ordens_servico;
CREATE POLICY "os: insert"
  ON public.ordens_servico FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

DROP POLICY IF EXISTS "os: update" ON public.ordens_servico;
CREATE POLICY "os: update"
  ON public.ordens_servico FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','montador')
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','montador')
  );

DROP POLICY IF EXISTS "os: delete" ON public.ordens_servico;
CREATE POLICY "os: delete"
  ON public.ordens_servico FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ── 7. RLS: ordens_servico_itens ──────────────────────────────

ALTER TABLE public.ordens_servico_itens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "os_itens: select" ON public.ordens_servico_itens;
CREATE POLICY "os_itens: select"
  ON public.ordens_servico_itens FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.ordens_servico os
      WHERE os.id = ordem_servico_id
        AND os.empresa_id = public.auth_empresa_id()
        AND public.auth_cargo() IN ('administrador','gestor','vendedor','montador')
    )
  );

DROP POLICY IF EXISTS "os_itens: insert" ON public.ordens_servico_itens;
CREATE POLICY "os_itens: insert"
  ON public.ordens_servico_itens FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ordens_servico os
      WHERE os.id = ordem_servico_id
        AND os.empresa_id = public.auth_empresa_id()
        AND public.auth_cargo() IN ('administrador','gestor')
    )
  );

DROP POLICY IF EXISTS "os_itens: delete" ON public.ordens_servico_itens;
CREATE POLICY "os_itens: delete"
  ON public.ordens_servico_itens FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.ordens_servico os
      WHERE os.id = ordem_servico_id
        AND os.empresa_id = public.auth_empresa_id()
        AND public.auth_cargo() IN ('administrador','gestor')
    )
  );

-- ── 8. RLS: ordens_servico_materiais ─────────────────────────

ALTER TABLE public.ordens_servico_materiais ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "os_materiais: select" ON public.ordens_servico_materiais;
CREATE POLICY "os_materiais: select"
  ON public.ordens_servico_materiais FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.ordens_servico os
      WHERE os.id = ordem_servico_id
        AND os.empresa_id = public.auth_empresa_id()
        AND public.auth_cargo() IN ('administrador','gestor','montador','estoquista')
    )
  );

DROP POLICY IF EXISTS "os_materiais: insert" ON public.ordens_servico_materiais;
CREATE POLICY "os_materiais: insert"
  ON public.ordens_servico_materiais FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ordens_servico os
      WHERE os.id = ordem_servico_id
        AND os.empresa_id = public.auth_empresa_id()
        AND public.auth_cargo() IN ('administrador','gestor','montador')
    )
  );

DROP POLICY IF EXISTS "os_materiais: delete" ON public.ordens_servico_materiais;
CREATE POLICY "os_materiais: delete"
  ON public.ordens_servico_materiais FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.ordens_servico os
      WHERE os.id = ordem_servico_id
        AND os.empresa_id = public.auth_empresa_id()
        AND public.auth_cargo() IN ('administrador','gestor','montador')
    )
  );

-- ── 9. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('ordens_servico','ordens_servico_itens','ordens_servico_materiais')
ORDER BY table_name;
