-- ============================================================
-- SEED MANUAL — rodar no SQL Editor do Supabase
-- Alternativa ao npm run seed quando não há service role key
-- ============================================================

-- 1. Verificar se as migrations foram aplicadas
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('empresas', 'usuarios');

-- 2. Verificar se a empresa seed já existe
SELECT id, razao_social FROM public.empresas
WHERE id = '00000000-0000-4000-a000-000000000001';

-- 3. Verificar se o usuário já existe em auth.users
SELECT id, email, email_confirmed_at, raw_app_meta_data
FROM auth.users
WHERE email = 'admin@demarch.com';

-- ============================================================
-- SE as tabelas existirem E o usuário NÃO existir,
-- execute os blocos abaixo um de cada vez:
-- ============================================================

-- BLOCO A: Criar empresa (se não existir)
INSERT INTO public.empresas (id, razao_social, nome_fantasia, cnpj, plano, ativo)
VALUES (
  '00000000-0000-4000-a000-000000000001',
  'Demarch Vidraçaria Ltda',
  'Demarch Vidraçaria',
  '00.000.000/0001-00',
  'profissional',
  true
)
ON CONFLICT (id) DO NOTHING;

-- BLOCO B: Criar usuário auth + perfil
-- (O SQL Editor roda como service_role — pode inserir em auth.users)
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  role,
  aud,
  created_at,
  updated_at
)
VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'admin@demarch.com',
  crypt('Demarch@2024!', gen_salt('bf')),
  now(),
  '{"empresa_id": "00000000-0000-4000-a000-000000000001", "cargo": "administrador"}'::jsonb,
  '{"nome": "Administrador"}'::jsonb,
  'authenticated',
  'authenticated',
  now(),
  now()
);
-- O trigger on_auth_user_created cria a linha em public.usuarios automaticamente.

-- BLOCO C: Verificar resultado
SELECT u.id, u.email, p.nome, p.cargo, p.empresa_id
FROM auth.users u
JOIN public.usuarios p ON p.id = u.id
WHERE u.email = 'admin@demarch.com';
