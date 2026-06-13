-- ============================================================
-- Migration 018 — Tabela auditoria
-- Registro imutável de criação / edição / exclusão de entidades
-- ============================================================

CREATE TABLE IF NOT EXISTS public.auditoria (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID        NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  usuario_id  UUID        REFERENCES public.usuarios(id) ON DELETE SET NULL,
  entidade    TEXT        NOT NULL,   -- 'cliente' | 'orcamento' | 'os' | 'estoque' | ...
  entidade_id UUID,
  acao        TEXT        NOT NULL,   -- 'criacao' | 'edicao' | 'exclusao'
  descricao   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_auditoria_empresa_id      ON public.auditoria (empresa_id);
CREATE INDEX idx_auditoria_empresa_created ON public.auditoria (empresa_id, created_at DESC);
CREATE INDEX idx_auditoria_entidade        ON public.auditoria (empresa_id, entidade);

ALTER TABLE public.auditoria ENABLE ROW LEVEL SECURITY;

-- Qualquer usuário autenticado da empresa pode ler os logs
CREATE POLICY "auditoria_select_empresa" ON public.auditoria
  FOR SELECT USING (empresa_id = public.auth_empresa_id());

-- Apenas administradores e gestores podem inserir logs (via server action)
CREATE POLICY "auditoria_insert_empresa" ON public.auditoria
  FOR INSERT WITH CHECK (empresa_id = public.auth_empresa_id());

-- Imutável: sem UPDATE ou DELETE
