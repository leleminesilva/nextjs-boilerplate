-- Make logos and favicons buckets publicly readable
-- (logos used in sidebar, PDFs; favicons used in browser tab)
UPDATE storage.buckets SET public = true WHERE id IN ('logos', 'favicons');

-- Replace auth-required read policies with public read
DROP POLICY IF EXISTS "logos read"    ON storage.objects;
DROP POLICY IF EXISTS "favicons read" ON storage.objects;

CREATE POLICY "logos public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'logos');

CREATE POLICY "favicons public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'favicons');
