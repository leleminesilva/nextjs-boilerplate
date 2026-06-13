-- ============================================================
-- Migration 016 — Campos de endereço na tabela empresas
-- + política RLS para admins atualizarem sua empresa
-- ============================================================

ALTER TABLE public.empresas
  ADD COLUMN IF NOT EXISTS endereco TEXT,
  ADD COLUMN IF NOT EXISTS cidade   TEXT,
  ADD COLUMN IF NOT EXISTS estado   CHAR(2),
  ADD COLUMN IF NOT EXISTS cep      TEXT;

-- Permissão para administradores atualizarem os dados da própria empresa
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename  = 'empresas'
      AND policyname = 'empresas_update_admin'
  ) THEN
    CREATE POLICY "empresas_update_admin" ON public.empresas
      FOR UPDATE
      USING (
        id = public.auth_empresa_id()
        AND public.auth_cargo() = 'administrador'
      );
  END IF;
END $$;

-- Política SELECT para a própria empresa (caso ainda não exista)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename  = 'empresas'
      AND policyname = 'empresas_select_own'
  ) THEN
    CREATE POLICY "empresas_select_own" ON public.empresas
      FOR SELECT
      USING (id = public.auth_empresa_id());
  END IF;
END $$;
