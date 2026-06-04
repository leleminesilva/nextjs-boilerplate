-- ============================================================
-- RESET COMPLETO — CRM Demarch
-- Apaga tudo e recomeça do zero.
-- Cole no SQL Editor do Supabase e clique Run.
-- ============================================================

-- 1. Remover trigger em auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. Remover funções
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.auth_empresa_id() CASCADE;
DROP FUNCTION IF EXISTS public.auth_cargo() CASCADE;
DROP FUNCTION IF EXISTS public.set_updated_at() CASCADE;

-- 3. Remover tabelas (CASCADE remove FK dependentes)
DROP TABLE IF EXISTS public.usuarios CASCADE;
DROP TABLE IF EXISTS public.empresas CASCADE;

-- 4. Remover tipos/enums
DROP TYPE IF EXISTS public.cargo_enum CASCADE;
DROP TYPE IF EXISTS public.plano_enum CASCADE;
DROP TYPE IF EXISTS public.orcamento_status_enum CASCADE;
DROP TYPE IF EXISTS public.ordem_servico_status_enum CASCADE;
DROP TYPE IF EXISTS public.tipo_evento_enum CASCADE;
DROP TYPE IF EXISTS public.status_evento_enum CASCADE;
DROP TYPE IF EXISTS public.tipo_endereco_enum CASCADE;
DROP TYPE IF EXISTS public.financeiro_tipo_enum CASCADE;
DROP TYPE IF EXISTS public.financeiro_categoria_enum CASCADE;

-- 5. Remover dados de auth (identities primeiro, depois users)
DELETE FROM auth.identities
WHERE user_id IN (
  SELECT id FROM auth.users
  WHERE email IN ('leandro@demarch.com', 'admin@demarch.com')
);

DELETE FROM auth.users
WHERE email IN ('leandro@demarch.com', 'admin@demarch.com');

-- 6. Confirmar que está limpo
SELECT 'enums' AS tipo, count(*)::text AS total
FROM pg_type WHERE typname IN (
  'cargo_enum','plano_enum','orcamento_status_enum',
  'ordem_servico_status_enum','tipo_evento_enum','status_evento_enum',
  'tipo_endereco_enum','financeiro_tipo_enum','financeiro_categoria_enum'
)
UNION ALL
SELECT 'tabelas', count(*)::text
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN ('empresas','usuarios')
UNION ALL
SELECT 'usuarios auth', count(*)::text
FROM auth.users
WHERE email IN ('leandro@demarch.com', 'admin@demarch.com');
