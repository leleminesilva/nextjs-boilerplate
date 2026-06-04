-- ============================================================
-- SETUP COMPLETO — CRM Demarch
-- Cole TODO este conteúdo no SQL Editor do Supabase e clique Run.
-- Ordem: enums → set_updated_at → tabelas → funções auth → RLS → trigger → seed
-- ============================================================

-- ── 1. ENUMS ─────────────────────────────────────────────────

CREATE TYPE public.cargo_enum AS ENUM (
  'administrador','gestor','vendedor','montador','estoquista','financeiro'
);
CREATE TYPE public.plano_enum AS ENUM ('basico','profissional','enterprise');
CREATE TYPE public.orcamento_status_enum AS ENUM (
  'em_elaboracao','aguardando_aprovacao','aprovado','reprovado','cancelado','faturado'
);
CREATE TYPE public.ordem_servico_status_enum AS ENUM (
  'aberta','em_fabricacao','aguardando_instalacao','em_instalacao','concluida','cancelada'
);
CREATE TYPE public.tipo_evento_enum AS ENUM (
  'medicao','instalacao','assistencia_tecnica','retorno','entrega','visita_comercial'
);
CREATE TYPE public.status_evento_enum AS ENUM (
  'agendado','em_deslocamento','em_andamento','realizado','cancelado','reagendado'
);
CREATE TYPE public.tipo_endereco_enum AS ENUM ('residencial','comercial','obra','outros');
CREATE TYPE public.financeiro_tipo_enum AS ENUM ('receita','despesa');
CREATE TYPE public.financeiro_categoria_enum AS ENUM (
  'venda_produto','venda_servico','comissao_recebida',
  'fornecedor','folha_pagamento','comissao_paga','aluguel','transporte','outros'
);

-- ── 2. FUNÇÃO: set_updated_at (sem dependência de tabela) ────

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- ── 3. TABELA: empresas ──────────────────────────────────────

CREATE TABLE public.empresas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razao_social  TEXT NOT NULL,
  nome_fantasia TEXT,
  cnpj          TEXT NOT NULL UNIQUE,
  telefone      TEXT,
  email         TEXT,
  plano         public.plano_enum NOT NULL DEFAULT 'basico',
  ativo         BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_empresas_cnpj ON public.empresas (cnpj);
CREATE TRIGGER trg_empresas_updated_at
  BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 4. TABELA: usuarios ──────────────────────────────────────

CREATE TABLE public.usuarios (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE RESTRICT,
  email      TEXT NOT NULL,
  nome       TEXT NOT NULL,
  cargo      public.cargo_enum NOT NULL,
  ativo      BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_usuarios_empresa_id ON public.usuarios (empresa_id);
CREATE INDEX idx_usuarios_cargo      ON public.usuarios (empresa_id, cargo);
CREATE TRIGGER trg_usuarios_updated_at
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 5. FUNÇÕES AUTH (dependem de public.usuarios existir) ────

CREATE OR REPLACE FUNCTION public.auth_empresa_id()
RETURNS uuid LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT empresa_id FROM public.usuarios WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.auth_cargo()
RETURNS public.cargo_enum LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT cargo FROM public.usuarios WHERE id = auth.uid() LIMIT 1;
$$;

-- ── 6. RLS: empresas ─────────────────────────────────────────

ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "empresas: select own empresa" ON public.empresas FOR SELECT
  USING (id = public.auth_empresa_id());
CREATE POLICY "empresas: insert via service role only" ON public.empresas FOR INSERT
  WITH CHECK (false);
CREATE POLICY "empresas: update via service role only" ON public.empresas FOR UPDATE
  USING (false);
CREATE POLICY "empresas: delete via service role only" ON public.empresas FOR DELETE
  USING (false);

-- ── 7. RLS: usuarios ─────────────────────────────────────────

ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usuarios: select within empresa" ON public.usuarios FOR SELECT
  USING (empresa_id = public.auth_empresa_id());
CREATE POLICY "usuarios: update own row" ON public.usuarios FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND empresa_id = public.auth_empresa_id());
CREATE POLICY "usuarios: insert via service role only" ON public.usuarios FOR INSERT
  WITH CHECK (false);
CREATE POLICY "usuarios: delete blocked" ON public.usuarios FOR DELETE
  USING (false);

-- ── 8. TRIGGER: auth.users → usuarios ───────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.usuarios (id, empresa_id, nome, email, cargo, ativo)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_app_meta_data->>'empresa_id', NEW.raw_user_meta_data->>'empresa_id')::uuid,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email,'@',1)),
    NEW.email,
    COALESCE(NEW.raw_app_meta_data->>'cargo', NEW.raw_user_meta_data->>'cargo','vendedor')::public.cargo_enum,
    true
  );
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── 9. SEED: empresa ─────────────────────────────────────────

INSERT INTO public.empresas (id, razao_social, nome_fantasia, cnpj, plano, ativo)
VALUES (
  '00000000-0000-4000-a000-000000000001',
  'Demarch Vidraçaria Ltda',
  'Demarch Vidraçaria',
  '00.000.000/0001-00',
  'profissional',
  true
);

-- ── 10. SEED: usuário admin ───────────────────────────────────

INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, role, aud,
  confirmation_token, recovery_token, email_change_token_new,
  email_change, phone_change_token, phone_change, reauthentication_token,
  created_at, updated_at
)
VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'leandro@demarch.com',
  crypt('LeandroDemarch5562', gen_salt('bf')),
  now(),
  '{"empresa_id":"00000000-0000-4000-a000-000000000001","cargo":"administrador"}'::jsonb,
  '{"nome":"Leandro"}'::jsonb,
  'authenticated', 'authenticated',
  '', '', '', '', '', '', '',
  now(), now()
);

-- ── 11. SEED: identity de email (necessário para login) ──────

INSERT INTO auth.identities (
  id, user_id, identity_data, provider, provider_id,
  last_sign_in_at, created_at, updated_at
)
SELECT
  gen_random_uuid(),
  u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email),
  'email',
  u.email,
  now(), now(), now()
FROM auth.users u
WHERE u.email = 'leandro@demarch.com';

-- ── 12. VERIFICAÇÃO FINAL ─────────────────────────────────────

SELECT
  u.email,
  u.email_confirmed_at IS NOT NULL AS email_confirmado,
  p.nome,
  p.cargo,
  p.ativo,
  e.razao_social AS empresa
FROM auth.users u
JOIN public.usuarios p ON p.id = u.id
JOIN public.empresas e ON e.id = p.empresa_id
WHERE u.email = 'leandro@demarch.com';
