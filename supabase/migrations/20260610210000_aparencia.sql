-- ============================================================
-- Sprint 13.3 — Aparência e Personalização Visual
-- ============================================================

-- 1. Per-user theme preference (light | dark | system)
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS tema VARCHAR(20) NOT NULL DEFAULT 'system';

-- 2. Per-company customization in empresa_configuracoes
ALTER TABLE public.empresa_configuracoes
  ADD COLUMN IF NOT EXISTS cor_primaria VARCHAR(20) NOT NULL DEFAULT 'blue',
  ADD COLUMN IF NOT EXISTS favicon_url  TEXT;

-- 3. Allow admins to update their empresa (logo_url etc.)
CREATE POLICY "empresas: admin update"
  ON public.empresas FOR UPDATE
  USING (
    id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  )
  WITH CHECK (id = public.auth_empresa_id());

-- 4. Storage bucket: logos (5 MB, images only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'logos', 'logos', false, 5242880,
  ARRAY['image/jpeg','image/png','image/svg+xml','image/webp']
) ON CONFLICT (id) DO NOTHING;

-- 5. Storage bucket: favicons (1 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'favicons', 'favicons', false, 1048576,
  ARRAY['image/x-icon','image/png','image/svg+xml']
) ON CONFLICT (id) DO NOTHING;

-- 6. Storage policies: authenticated users can upload/read
DROP POLICY IF EXISTS "logos upload"  ON storage.objects;
DROP POLICY IF EXISTS "logos read"    ON storage.objects;
DROP POLICY IF EXISTS "favicons upload" ON storage.objects;
DROP POLICY IF EXISTS "favicons read"   ON storage.objects;

CREATE POLICY "logos upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'logos');

CREATE POLICY "logos read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'logos');

CREATE POLICY "favicons upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'favicons');

CREATE POLICY "favicons read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'favicons');
