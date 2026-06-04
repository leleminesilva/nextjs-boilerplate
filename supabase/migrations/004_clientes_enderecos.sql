-- ============================================================
-- Migration 004 — Clientes + Endereços
-- ============================================================

-- ── 1. TABELA: clientes ───────────────────────────────────────

CREATE TABLE public.clientes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  criado_por  UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
  tipo        TEXT NOT NULL DEFAULT 'pessoa_fisica'
              CHECK (tipo IN ('pessoa_fisica','pessoa_juridica')),
  nome        TEXT NOT NULL,
  cpf_cnpj    TEXT,
  email       TEXT,
  telefone    TEXT,
  observacoes TEXT,
  ativo       BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_clientes_empresa_id  ON public.clientes (empresa_id);
CREATE INDEX idx_clientes_criado_por  ON public.clientes (criado_por);
CREATE INDEX idx_clientes_nome        ON public.clientes (empresa_id, nome);

CREATE TRIGGER trg_clientes_updated_at
  BEFORE UPDATE ON public.clientes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 2. TABELA: enderecos ──────────────────────────────────────

CREATE TABLE public.enderecos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  cliente_id  UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  tipo        public.tipo_endereco_enum NOT NULL DEFAULT 'residencial',
  cep         TEXT,
  logradouro  TEXT NOT NULL,
  numero      TEXT,
  complemento TEXT,
  bairro      TEXT,
  cidade      TEXT NOT NULL,
  estado      CHAR(2) NOT NULL,
  principal   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_enderecos_cliente_id ON public.enderecos (cliente_id);
CREATE INDEX idx_enderecos_empresa_id ON public.enderecos (empresa_id);

CREATE TRIGGER trg_enderecos_updated_at
  BEFORE UPDATE ON public.enderecos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 3. RLS: clientes ──────────────────────────────────────────

ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;

-- Administrador e Gestor veem todos da empresa.
-- Vendedor vê apenas os que criou.
CREATE POLICY "clientes: select"
  ON public.clientes FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      public.auth_cargo() IN ('administrador','gestor')
      OR (public.auth_cargo() = 'vendedor' AND criado_por = auth.uid())
    )
  );

-- Qualquer cargo com acesso pode criar (empresa_id e criado_por travados).
CREATE POLICY "clientes: insert"
  ON public.clientes FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor')
    AND criado_por = auth.uid()
  );

-- Admin/Gestor edita qualquer cliente. Vendedor edita só o que criou.
CREATE POLICY "clientes: update"
  ON public.clientes FOR UPDATE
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

-- Somente administrador pode excluir.
CREATE POLICY "clientes: delete"
  ON public.clientes FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ── 4. RLS: enderecos ─────────────────────────────────────────

ALTER TABLE public.enderecos ENABLE ROW LEVEL SECURITY;

-- Acesso ao endereço segue o acesso ao cliente (empresa_id + cargo).
CREATE POLICY "enderecos: select"
  ON public.enderecos FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

CREATE POLICY "enderecos: insert"
  ON public.enderecos FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor','vendedor')
  );

CREATE POLICY "enderecos: update"
  ON public.enderecos FOR UPDATE
  USING (empresa_id = public.auth_empresa_id())
  WITH CHECK (empresa_id = public.auth_empresa_id());

CREATE POLICY "enderecos: delete"
  ON public.enderecos FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() IN ('administrador','gestor')
  );

-- ── 5. VERIFICAÇÃO ───────────────────────────────────────────

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('clientes','enderecos')
ORDER BY table_name;
