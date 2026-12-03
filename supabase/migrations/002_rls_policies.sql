-- ============================================================================
-- SMART POSYANDU - Migration 002: Row Level Security (RLS) Policies
-- Melindungi seluruh data pribadi ibu, anak, dan pengguna sesuai role.
-- ============================================================================

-- Helper aman untuk membaca role pengguna yang sedang login tanpa memicu rekursi RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'kader') AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

-- Aktifkan RLS pada semua tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.child_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pregnant_mothers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pregnancy_checkups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.immunizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posyandu_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posyandu_settings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_staff());

DROP POLICY IF EXISTS "Users can update own profile safely" ON public.profiles;
CREATE POLICY "Users can update own profile safely"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin can manage all profiles" ON public.profiles;
CREATE POLICY "Admin can manage all profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. CHILDREN (Balita)
-- Orang tua hanya melihat anak miliknya (parent_user_id = auth.uid())
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Staff can view all children" ON public.children;
CREATE POLICY "Staff can view all children"
  ON public.children FOR SELECT
  USING (public.is_staff() OR parent_user_id = auth.uid());

DROP POLICY IF EXISTS "Staff can insert children" ON public.children;
CREATE POLICY "Staff can insert children"
  ON public.children FOR INSERT
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Staff can update children" ON public.children;
CREATE POLICY "Staff can update children"
  ON public.children FOR UPDATE
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Admin or Kader can delete children" ON public.children;
CREATE POLICY "Admin or Kader can delete children"
  ON public.children FOR DELETE
  USING (public.is_staff());

-- ----------------------------------------------------------------------------
-- 3. CHILD_MEASUREMENTS (Pemeriksaan Balita)
-- Orang tua hanya melihat riwayat pemeriksaan anak miliknya
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "View child measurements by role" ON public.child_measurements;
CREATE POLICY "View child measurements by role"
  ON public.child_measurements FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.children c
      WHERE c.id = child_measurements.child_id
        AND c.parent_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Staff can insert measurements" ON public.child_measurements;
CREATE POLICY "Staff can insert measurements"
  ON public.child_measurements FOR INSERT
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Staff can update measurements" ON public.child_measurements;
CREATE POLICY "Staff can update measurements"
  ON public.child_measurements FOR UPDATE
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Staff can delete measurements" ON public.child_measurements;
CREATE POLICY "Staff can delete measurements"
  ON public.child_measurements FOR DELETE
  USING (public.is_staff());

-- ----------------------------------------------------------------------------
-- 4. PREGNANT_MOTHERS (Ibu Hamil)
-- Hanya Admin/Kader atau ibu hamil yang bersangkutan (user_id = auth.uid())
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "View pregnant mothers by role" ON public.pregnant_mothers;
CREATE POLICY "View pregnant mothers by role"
  ON public.pregnant_mothers FOR SELECT
  USING (public.is_staff() OR user_id = auth.uid());

DROP POLICY IF EXISTS "Staff can manage pregnant mothers" ON public.pregnant_mothers;
CREATE POLICY "Staff can manage pregnant mothers"
  ON public.pregnant_mothers FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- ----------------------------------------------------------------------------
-- 5. PREGNANCY_CHECKUPS (Pemeriksaan Ibu Hamil)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "View pregnancy checkups by role" ON public.pregnancy_checkups;
CREATE POLICY "View pregnancy checkups by role"
  ON public.pregnancy_checkups FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.pregnant_mothers m
      WHERE m.id = pregnancy_checkups.mother_id
        AND m.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Staff can manage pregnancy checkups" ON public.pregnancy_checkups;
CREATE POLICY "Staff can manage pregnancy checkups"
  ON public.pregnancy_checkups FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- ----------------------------------------------------------------------------
-- 6. IMMUNIZATIONS (Imunisasi Balita)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "View immunizations by role" ON public.immunizations;
CREATE POLICY "View immunizations by role"
  ON public.immunizations FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.children c
      WHERE c.id = immunizations.child_id
        AND c.parent_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Staff can manage immunizations" ON public.immunizations;
CREATE POLICY "Staff can manage immunizations"
  ON public.immunizations FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- ----------------------------------------------------------------------------
-- 7. POSYANDU_SCHEDULES (Jadwal Kegiatan)
-- Semua pengguna terautentikasi dapat melihat jadwal; Admin/Kader dapat mengelola
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can view schedules" ON public.posyandu_schedules;
CREATE POLICY "Authenticated users can view schedules"
  ON public.posyandu_schedules FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Staff can manage schedules" ON public.posyandu_schedules;
CREATE POLICY "Staff can manage schedules"
  ON public.posyandu_schedules FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- ----------------------------------------------------------------------------
-- 8. HEALTH_ARTICLES (Edukasi Kesehatan)
-- Semua pengguna terautentikasi dapat membaca artikel terbit; Admin/Kader mengelola
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can read published articles" ON public.health_articles;
CREATE POLICY "Authenticated users can read published articles"
  ON public.health_articles FOR SELECT
  USING (auth.uid() IS NOT NULL AND (is_published = true OR public.is_staff()));

DROP POLICY IF EXISTS "Staff can manage articles" ON public.health_articles;
CREATE POLICY "Staff can manage articles"
  ON public.health_articles FOR ALL
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- ----------------------------------------------------------------------------
-- 9. ACTIVITY_LOGS (Log Aktivitas)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Staff can view activity logs" ON public.activity_logs;
CREATE POLICY "Staff can view activity logs"
  ON public.activity_logs FOR SELECT
  USING (public.is_staff() OR user_id = auth.uid());

DROP POLICY IF EXISTS "Authenticated users can insert own activity logs" ON public.activity_logs;
CREATE POLICY "Authenticated users can insert own activity logs"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND (user_id IS NULL OR user_id = auth.uid()));

-- ----------------------------------------------------------------------------
-- 10. POSYANDU_SETTINGS (Identitas Posyandu)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can read posyandu settings" ON public.posyandu_settings;
CREATE POLICY "Authenticated users can read posyandu settings"
  ON public.posyandu_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can update posyandu settings" ON public.posyandu_settings;
CREATE POLICY "Admin can update posyandu settings"
  ON public.posyandu_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
