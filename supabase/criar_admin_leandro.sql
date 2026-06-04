-- ============================================================
-- Criar usuário administrador: leandro@demarch.com
-- Rodar no SQL Editor do Supabase (executa como service_role)
-- Execute os blocos UM DE CADA VEZ e verifique o resultado.
-- ============================================================

-- ── BLOCO 1: Garantir que a empresa existe ─────────────────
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

-- ── BLOCO 2: Criar usuário auth ────────────────────────────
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
  'leandro@demarch.com',
  crypt('LeandroDemarch5562', gen_salt('bf')),
  now(),
  '{"empresa_id": "00000000-0000-4000-a000-000000000001", "cargo": "administrador"}'::jsonb,
  '{"nome": "Leandro"}'::jsonb,
  'authenticated',
  'authenticated',
  now(),
  now()
);

-- ── BLOCO 3: Confirmar que funcionou ──────────────────────
SELECT
  u.id,
  u.email,
  u.email_confirmed_at,
  p.nome,
  p.cargo,
  p.ativo,
  p.empresa_id
FROM auth.users u
LEFT JOIN public.usuarios p ON p.id = u.id
WHERE u.email = 'leandro@demarch.com';
