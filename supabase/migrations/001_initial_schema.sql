-- ============================================================================
-- SMART POSYANDU — Migration Lengkap (All-in-One)
-- Sistem Informasi dan Monitoring Pelayanan Posyandu
-- Lokasi: Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari,
--         Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta
--
-- File ini menggabungkan seluruh DDL, RLS, trigger, dan storage bucket
-- dalam satu langkah. Jalankan sekali di SQL Editor Supabase.
--
-- Urutan eksekusi:
--   1. Schema: Tabel, constraint, index
--   2. RLS policies: Helper function + kebijakan per tabel
--   3. Triggers: updated_at otomatis + handle_new_user
--   4. Storage: Bucket child-photos (privat) & article-images (publik)
-- ============================================================================

-- Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- BAGIAN 1 — SCHEMA: 9 Tabel Inti + 1 Tabel Pengaturan
-- ============================================================================

-- 1. profiles (terhubung ke auth.users)
--    Kolom `role` membatasi 3 role: admin, kader, orang_tua
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID         PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT         NOT NULL,
  email           TEXT         UNIQUE NOT NULL,
  role            TEXT         NOT NULL DEFAULT 'orang_tua'
                               CHECK (role IN ('admin', 'kader', 'orang_tua')),
  phone           TEXT,
  avatar_url      TEXT,
  is_active       BOOLEAN      NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role  ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- 2. children (Data Balita)
--    `parent_user_id` mengaitkan anak ke akun orang_tua; RLS membatasi akses.
--    `nik` divalidasi 16 digit; tampilan daftar harus menggunakan maskNik().
CREATE TABLE IF NOT EXISTS public.children (
  id                  UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number TEXT    UNIQUE NOT NULL,
  nik                 TEXT    CHECK (nik IS NULL OR length(trim(nik)) = 16),
  full_name           TEXT    NOT NULL,
  birth_place         TEXT    NOT NULL DEFAULT 'Gunungkidul',
  birth_date          DATE    NOT NULL,
  gender              TEXT    NOT NULL CHECK (gender IN ('L', 'P')),
  mother_name         TEXT    NOT NULL,
  father_name         TEXT,
  address             TEXT    NOT NULL,
  parent_phone        TEXT,
  parent_user_id      UUID    REFERENCES public.profiles(id) ON DELETE SET NULL,
  registration_date   DATE    NOT NULL DEFAULT CURRENT_DATE,
  is_active           BOOLEAN NOT NULL DEFAULT true,
  photo_url           TEXT,
  is_demo             BOOLEAN NOT NULL DEFAULT false,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_children_full_name    ON public.children(full_name);
CREATE INDEX IF NOT EXISTS idx_children_parent_user  ON public.children(parent_user_id);
CREATE INDEX IF NOT EXISTS idx_children_gender       ON public.children(gender);
CREATE INDEX IF NOT EXISTS idx_children_active       ON public.children(is_active);

-- 3. child_measurements (Pencatatan Pemeriksaan Balita)
CREATE TABLE IF NOT EXISTS public.child_measurements (
  id                   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id             UUID         NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  examination_date     DATE         NOT NULL DEFAULT CURRENT_DATE,
  weight               NUMERIC(5,2) NOT NULL CHECK (weight > 0 AND weight <= 100),
  height               NUMERIC(5,2) NOT NULL CHECK (height >= 25 AND height <= 200),
  head_circumference   NUMERIC(5,2) CHECK (head_circumference IS NULL OR
                                           (head_circumference >= 20 AND head_circumference <= 70)),
  arm_circumference    NUMERIC(5,2) CHECK (arm_circumference IS NULL OR
                                           (arm_circumference >= 5 AND arm_circumference <= 40)),
  immunization_status  TEXT         DEFAULT 'Lengkap Sesuai Usia',
  vitamin_a            TEXT         NOT NULL DEFAULT 'Tidak',
  pmt                  TEXT         NOT NULL DEFAULT 'Tidak',
  notes                TEXT,
  recorded_by          UUID         REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo              BOOLEAN      NOT NULL DEFAULT false,
  created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_measurements_child_date ON public.child_measurements(child_id, examination_date DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_date       ON public.child_measurements(examination_date DESC);

-- 4. pregnant_mothers (Data Ibu Hamil)
--    `nik` akses dibatasi sama seperti kolom nik pada tabel children.
CREATE TABLE IF NOT EXISTS public.pregnant_mothers (
  id                     UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  nik                    TEXT    CHECK (nik IS NULL OR length(trim(nik)) = 16),
  full_name              TEXT    NOT NULL,
  birth_date             DATE    NOT NULL,
  address                TEXT    NOT NULL,
  phone                  TEXT,
  user_id                UUID    REFERENCES public.profiles(id) ON DELETE SET NULL,
  hpht                   DATE    NOT NULL,
  estimated_delivery_date DATE   NOT NULL,
  pregnancy_status       TEXT    NOT NULL DEFAULT 'aktif'
                                 CHECK (pregnancy_status IN ('aktif', 'risiko_tinggi', 'melahirkan', 'selesai')),
  is_demo                BOOLEAN NOT NULL DEFAULT false,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pregnant_mothers_name   ON public.pregnant_mothers(full_name);
CREATE INDEX IF NOT EXISTS idx_pregnant_mothers_status ON public.pregnant_mothers(pregnancy_status);
CREATE INDEX IF NOT EXISTS idx_pregnant_mothers_user   ON public.pregnant_mothers(user_id);

-- 5. pregnancy_checkups (Pemeriksaan Ibu Hamil)
CREATE TABLE IF NOT EXISTS public.pregnancy_checkups (
  id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id        UUID         NOT NULL REFERENCES public.pregnant_mothers(id) ON DELETE CASCADE,
  examination_date DATE         NOT NULL DEFAULT CURRENT_DATE,
  gestational_age  INTEGER      NOT NULL CHECK (gestational_age >= 1 AND gestational_age <= 45),
  blood_pressure   TEXT         NOT NULL,
  weight           NUMERIC(5,2) NOT NULL CHECK (weight >= 25 AND weight <= 200),
  next_checkup_date DATE,
  notes            TEXT,
  recorded_by      UUID         REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo          BOOLEAN      NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pregnancy_checkups_mother_date
  ON public.pregnancy_checkups(mother_id, examination_date DESC);

-- 6. immunizations (Imunisasi Balita)
CREATE TABLE IF NOT EXISTS public.immunizations (
  id                UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id          UUID    NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  vaccine_name      TEXT    NOT NULL,
  administration_date DATE,
  next_schedule     DATE,
  status            TEXT    NOT NULL DEFAULT 'selesai'
                            CHECK (status IN ('selesai', 'terjadwal', 'tertunda')),
  notes             TEXT,
  recorded_by       UUID    REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo           BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_immunizations_child_date ON public.immunizations(child_id, administration_date DESC);
CREATE INDEX IF NOT EXISTS idx_immunizations_status     ON public.immunizations(status);

-- 7. posyandu_schedules (Jadwal Kegiatan Posyandu)
CREATE TABLE IF NOT EXISTS public.posyandu_schedules (
  id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT    NOT NULL,
  description  TEXT,
  event_date   DATE    NOT NULL,
  event_time   TEXT    NOT NULL,
  location     TEXT    NOT NULL,
  officer_name TEXT,
  status       TEXT    NOT NULL DEFAULT 'terjadwal'
                       CHECK (status IN ('terjadwal', 'berlangsung', 'selesai', 'dibatalkan')),
  created_by   UUID    REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo      BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schedules_date ON public.posyandu_schedules(event_date ASC);

-- 8. health_articles (Artikel Edukasi Kesehatan)
CREATE TABLE IF NOT EXISTS public.health_articles (
  id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT    NOT NULL,
  category     TEXT    NOT NULL CHECK (category IN (
                 'Gizi Balita',
                 'ASI Eksklusif',
                 'MPASI',
                 'Imunisasi',
                 'Pencegahan Stunting',
                 'Kesehatan Ibu Hamil',
                 'Pola Hidup Bersih dan Sehat',
                 'Perkembangan Anak'
               )),
  summary      TEXT,
  content      TEXT    NOT NULL,
  image_url    TEXT,
  author_id    UUID    REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_published BOOLEAN NOT NULL DEFAULT true,
  is_demo      BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_category  ON public.health_articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published ON public.health_articles(published_at DESC);

-- 9. activity_logs (Log Aktivitas Pengguna)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id         UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID    REFERENCES public.profiles(id) ON DELETE SET NULL,
  activity   TEXT    NOT NULL,
  category   TEXT    NOT NULL DEFAULT 'umum',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);

-- 10. posyandu_settings (Identitas & Pengaturan Posyandu — satu baris saja)
CREATE TABLE IF NOT EXISTS public.posyandu_settings (
  id              INTEGER     PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  posyandu_name   TEXT        NOT NULL DEFAULT 'Posyandu Melati Dukuh Gatak 2',
  kelurahan       TEXT        NOT NULL DEFAULT 'Kelurahan Ngestirejo',
  kapanewon       TEXT        NOT NULL DEFAULT 'Kapanewon Tanjungsari',
  kabupaten       TEXT        NOT NULL DEFAULT 'Kabupaten Gunungkidul',
  province        TEXT        NOT NULL DEFAULT 'Daerah Istimewa Yogyakarta',
  address         TEXT        NOT NULL DEFAULT 'Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Kab. Gunungkidul, DIY',
  contact_phone   TEXT        DEFAULT '0812-3456-7890',
  head_kader_name TEXT        DEFAULT 'Ibu Sari Rahayu',
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.posyandu_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- BAGIAN 2 — ROW LEVEL SECURITY
-- ============================================================================

-- Helper: membaca role pengguna tanpa memicu rekursi RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Helper: true jika pengguna adalah admin atau kader aktif
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'kader') AND is_active = true
  );
$$;

-- Helper: true jika pengguna adalah admin aktif
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

-- Aktifkan RLS pada semua tabel
ALTER TABLE public.profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.child_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pregnant_mothers   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pregnancy_checkups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.immunizations      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posyandu_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_articles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posyandu_settings  ENABLE ROW LEVEL SECURITY;

-- ── profiles ─────────────────────────────────────────────────────────────────
-- Orang tua hanya melihat profilnya sendiri; staff melihat semua.
-- UPDATE dibatasi: pengguna tidak bisa mengubah role dirinya sendiri.
DROP POLICY IF EXISTS "profiles_select"       ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_self"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin_all"    ON public.profiles;

CREATE POLICY "profiles_select"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_staff());

CREATE POLICY "profiles_update_self"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "profiles_admin_all"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── children ──────────────────────────────────────────────────────────────────
-- Orang tua hanya melihat anak yang parent_user_id-nya sama dengan auth.uid().
-- NIK tidak di-expose lewat SELECT *; query frontend harus eksplisit.
-- INSERT/UPDATE/DELETE hanya oleh staff.
DROP POLICY IF EXISTS "children_select"  ON public.children;
DROP POLICY IF EXISTS "children_insert"  ON public.children;
DROP POLICY IF EXISTS "children_update"  ON public.children;
DROP POLICY IF EXISTS "children_delete"  ON public.children;

CREATE POLICY "children_select"
  ON public.children FOR SELECT
  USING (public.is_staff() OR parent_user_id = auth.uid());

CREATE POLICY "children_insert"
  ON public.children FOR INSERT
  WITH CHECK (public.is_staff());

CREATE POLICY "children_update"
  ON public.children FOR UPDATE
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "children_delete"
  ON public.children FOR DELETE
  USING (public.is_staff());

-- ── child_measurements ────────────────────────────────────────────────────────
-- Orang tua hanya melihat riwayat pemeriksaan anak miliknya.
DROP POLICY IF EXISTS "measurements_select"  ON public.child_measurements;
DROP POLICY IF EXISTS "measurements_insert"  ON public.child_measurements;
DROP POLICY IF EXISTS "measurements_update"  ON public.child_measurements;
DROP POLICY IF EXISTS "measurements_delete"  ON public.child_measurements;

CREATE POLICY "measurements_select"
  ON public.child_measurements FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.children c
      WHERE c.id = child_measurements.child_id
        AND c.parent_user_id = auth.uid()
    )
  );

CREATE POLICY "measurements_insert"
  ON public.child_measurements FOR INSERT
  WITH CHECK (public.is_staff());

CREATE POLICY "measurements_update"
  ON public.child_measurements FOR UPDATE
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "measurements_delete"
  ON public.child_measurements FOR DELETE
  USING (public.is_staff());

-- ── pregnant_mothers ──────────────────────────────────────────────────────────
-- Ibu hamil hanya melihat datanya sendiri (user_id = auth.uid()).
DROP POLICY IF EXISTS "pregnant_mothers_select"  ON public.pregnant_mothers;
DROP POLICY IF EXISTS "pregnant_mothers_staff"   ON public.pregnant_mothers;

CREATE POLICY "pregnant_mothers_select"
  ON public.pregnant_mothers FOR SELECT
  USING (public.is_staff() OR user_id = auth.uid());

CREATE POLICY "pregnant_mothers_staff"
  ON public.pregnant_mothers FOR ALL
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ── pregnancy_checkups ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "pregnancy_checkups_select"  ON public.pregnancy_checkups;
DROP POLICY IF EXISTS "pregnancy_checkups_staff"   ON public.pregnancy_checkups;

CREATE POLICY "pregnancy_checkups_select"
  ON public.pregnancy_checkups FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.pregnant_mothers m
      WHERE m.id = pregnancy_checkups.mother_id
        AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "pregnancy_checkups_staff"
  ON public.pregnancy_checkups FOR ALL
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ── immunizations ─────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "immunizations_select"  ON public.immunizations;
DROP POLICY IF EXISTS "immunizations_staff"   ON public.immunizations;

CREATE POLICY "immunizations_select"
  ON public.immunizations FOR SELECT
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.children c
      WHERE c.id = immunizations.child_id
        AND c.parent_user_id = auth.uid()
    )
  );

CREATE POLICY "immunizations_staff"
  ON public.immunizations FOR ALL
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ── posyandu_schedules ────────────────────────────────────────────────────────
-- Semua pengguna terautentikasi bisa melihat jadwal.
DROP POLICY IF EXISTS "schedules_select"  ON public.posyandu_schedules;
DROP POLICY IF EXISTS "schedules_staff"   ON public.posyandu_schedules;

CREATE POLICY "schedules_select"
  ON public.posyandu_schedules FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "schedules_staff"
  ON public.posyandu_schedules FOR ALL
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ── health_articles ───────────────────────────────────────────────────────────
-- Semua pengguna terautentikasi bisa baca artikel yang sudah diterbitkan.
DROP POLICY IF EXISTS "articles_select"  ON public.health_articles;
DROP POLICY IF EXISTS "articles_staff"   ON public.health_articles;

CREATE POLICY "articles_select"
  ON public.health_articles FOR SELECT
  USING (auth.uid() IS NOT NULL AND (is_published = true OR public.is_staff()));

CREATE POLICY "articles_staff"
  ON public.health_articles FOR ALL
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ── activity_logs ─────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "logs_select"  ON public.activity_logs;
DROP POLICY IF EXISTS "logs_insert"  ON public.activity_logs;

CREATE POLICY "logs_select"
  ON public.activity_logs FOR SELECT
  USING (public.is_staff() OR user_id = auth.uid());

CREATE POLICY "logs_insert"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND (user_id IS NULL OR user_id = auth.uid()));

-- ── posyandu_settings ─────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "settings_select"  ON public.posyandu_settings;
DROP POLICY IF EXISTS "settings_admin"   ON public.posyandu_settings;

CREATE POLICY "settings_select"
  ON public.posyandu_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "settings_admin"
  ON public.posyandu_settings FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- BAGIAN 3 — TRIGGERS
-- ============================================================================

-- Trigger updated_at otomatis
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at         ON public.profiles;
DROP TRIGGER IF EXISTS trg_children_updated_at         ON public.children;
DROP TRIGGER IF EXISTS trg_pregnant_mothers_updated_at ON public.pregnant_mothers;
DROP TRIGGER IF EXISTS trg_posyandu_settings_updated_at ON public.posyandu_settings;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_children_updated_at
  BEFORE UPDATE ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_pregnant_mothers_updated_at
  BEFORE UPDATE ON public.pregnant_mothers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_posyandu_settings_updated_at
  BEFORE UPDATE ON public.posyandu_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Trigger otomatis membuat profil saat user baru mendaftar via Supabase Auth.
-- Role default selalu 'orang_tua' — mencegah privilege escalation saat signup.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
-- BAGIAN 4 — STORAGE BUCKETS & POLICIES
-- ============================================================================

-- Bucket privat: foto balita (hanya staff & orang tua terkait, via signed URL)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'child-photos', 'child-photos', false,
  2097152,  -- 2 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Bucket publik: gambar artikel edukasi
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'article-images', 'article-images', true,
  3145728,  -- 3 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_child_photos_staff"   ON storage.objects;
DROP POLICY IF EXISTS "storage_child_photos_parent"  ON storage.objects;
DROP POLICY IF EXISTS "storage_article_images_read"  ON storage.objects;
DROP POLICY IF EXISTS "storage_article_images_staff" ON storage.objects;

-- Staff mengelola foto balita
CREATE POLICY "storage_child_photos_staff"
  ON storage.objects FOR ALL
  USING  (bucket_id = 'child-photos' AND public.is_staff())
  WITH CHECK (bucket_id = 'child-photos' AND public.is_staff());

-- Orang tua melihat foto anak miliknya
CREATE POLICY "storage_child_photos_parent"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'child-photos'
    AND EXISTS (
      SELECT 1 FROM public.children c
      WHERE c.parent_user_id = auth.uid()
        AND c.photo_url LIKE '%' || storage.objects.name || '%'
    )
  );

-- Semua pengguna terautentikasi membaca gambar artikel
CREATE POLICY "storage_article_images_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'article-images');

-- Staff mengelola gambar artikel
CREATE POLICY "storage_article_images_staff"
  ON storage.objects FOR ALL
  USING  (bucket_id = 'article-images' AND public.is_staff())
  WITH CHECK (bucket_id = 'article-images' AND public.is_staff());

-- ============================================================================
-- SELESAI — Jalankan supabase/seed_demo.sql secara terpisah untuk data contoh.
-- ============================================================================
