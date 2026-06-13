-- ============================================================
-- Migration 017 — Tabela empresa_configuracoes
-- Armazena preferências globais por empresa:
--   tema, prefixos de numeração, notificações
-- ============================================================

CREATE TABLE IF NOT EXISTS public.empresa_configuracoes (
  id                        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id                UUID        NOT NULL UNIQUE REFERENCES public.empresas(id) ON DELETE CASCADE,
  tema                      TEXT        NOT NULL DEFAULT 'claro',  -- 'claro' | 'escuro' | 'automatico'
  prefixo_orcamento         TEXT        NOT NULL DEFAULT 'ORC',
  prefixo_os                TEXT        NOT NULL DEFAULT 'OS',
  prefixo_pedido            TEXT        NOT NULL DEFAULT 'PED',
  notif_os_atrasadas        BOOLEAN     NOT NULL DEFAULT true,
  notif_materiais_pendentes BOOLEAN     NOT NULL DEFAULT true,
  notif_contas_vencendo     BOOLEAN     NOT NULL DEFAULT true,
  notif_compromissos_dia    BOOLEAN     NOT NULL DEFAULT true,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_empresa_configuracoes_updated_at
  BEFORE UPDATE ON public.empresa_configuracoes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.empresa_configuracoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "empresa_configuracoes_select" ON public.empresa_configuracoes
  FOR SELECT USING (empresa_id = public.auth_empresa_id());

CREATE POLICY "empresa_configuracoes_insert_admin" ON public.empresa_configuracoes
  FOR INSERT WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

CREATE POLICY "empresa_configuracoes_update_admin" ON public.empresa_configuracoes
  FOR UPDATE USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );
