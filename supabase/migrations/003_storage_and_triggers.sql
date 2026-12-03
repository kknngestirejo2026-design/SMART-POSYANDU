-- ============================================================================
-- SMART POSYANDU - Migration 003: Auth Triggers, Updated_at & Storage Buckets
-- ============================================================================

-- Fungsi trigger untuk memperbarui kolom updated_at otomatis
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_children_updated_at ON public.children;
CREATE TRIGGER trg_children_updated_at
  BEFORE UPDATE ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_pregnant_mothers_updated_at ON public.pregnant_mothers;
CREATE TRIGGER trg_pregnant_mothers_updated_at
  BEFORE UPDATE ON public.pregnant_mothers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_posyandu_settings_updated_at ON public.posyandu_settings;
CREATE TRIGGER trg_posyandu_settings_updated_at
  BEFORE UPDATE ON public.posyandu_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Trigger otomatis membuat profil saat user baru mendaftar via Supabase Auth
-- Keamanan: Role default selalu 'orang_tua' agar tidak terjadi privilege escalation saat signup.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'orang_tua',
    NEW.raw_user_meta_data ->> 'phone'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================

-- Bucket privat untuk foto balita (hanya staff & orang tua terkait via signed URL)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'child-photos',
  'child-photos',
  false,
  2097152, -- 2 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Bucket publik untuk gambar artikel edukasi
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'article-images',
  'article-images',
  true,
  3145728, -- 3 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Kebijakan Storage: child-photos
DROP POLICY IF EXISTS "Staff can manage child photos" ON storage.objects;
CREATE POLICY "Staff can manage child photos"
  ON storage.objects FOR ALL
  USING (bucket_id = 'child-photos' AND public.is_staff())
  WITH CHECK (bucket_id = 'child-photos' AND public.is_staff());

DROP POLICY IF EXISTS "Parents can view own child photos" ON storage.objects;
CREATE POLICY "Parents can view own child photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'child-photos'
    AND EXISTS (
      SELECT 1 FROM public.children c
      WHERE c.parent_user_id = auth.uid()
        AND c.photo_url LIKE '%' || storage.objects.name || '%'
    )
  );

-- Kebijakan Storage: article-images
DROP POLICY IF EXISTS "Anyone authenticated can read article images" ON storage.objects;
CREATE POLICY "Anyone authenticated can read article images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'article-images');

DROP POLICY IF EXISTS "Staff can manage article images" ON storage.objects;
CREATE POLICY "Staff can manage article images"
  ON storage.objects FOR ALL
  USING (bucket_id = 'article-images' AND public.is_staff())
  WITH CHECK (bucket_id = 'article-images' AND public.is_staff());
