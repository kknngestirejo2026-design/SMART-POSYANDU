-- ============================================================================
-- SMART POSYANDU - Migration 001: Database Schema, Constraints & Indexes
-- Lokasi: Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Gunungkidul
-- ============================================================================

-- Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel profiles (terhubung ke auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'orang_tua' CHECK (role IN ('admin', 'kader', 'orang_tua')),
  phone TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- 2. Tabel children (Data Balita)
CREATE TABLE IF NOT EXISTS public.children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number TEXT UNIQUE NOT NULL,
  nik TEXT CHECK (nik IS NULL OR length(trim(nik)) = 16),
  full_name TEXT NOT NULL,
  birth_place TEXT NOT NULL DEFAULT 'Gunungkidul',
  birth_date DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('L', 'P')),
  mother_name TEXT NOT NULL,
  father_name TEXT,
  address TEXT NOT NULL,
  parent_phone TEXT,
  parent_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  photo_url TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_children_full_name ON public.children(full_name);
CREATE INDEX IF NOT EXISTS idx_children_parent_user ON public.children(parent_user_id);
CREATE INDEX IF NOT EXISTS idx_children_gender ON public.children(gender);
CREATE INDEX IF NOT EXISTS idx_children_active ON public.children(is_active);

-- 3. Tabel child_measurements (Pencatatan Pemeriksaan Balita)
CREATE TABLE IF NOT EXISTS public.child_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  examination_date DATE NOT NULL DEFAULT CURRENT_DATE,
  weight NUMERIC(5,2) NOT NULL CHECK (weight > 0 AND weight <= 100),
  height NUMERIC(5,2) NOT NULL CHECK (height >= 25 AND height <= 200),
  head_circumference NUMERIC(5,2) CHECK (head_circumference IS NULL OR (head_circumference >= 20 AND head_circumference <= 70)),
  arm_circumference NUMERIC(5,2) CHECK (arm_circumference IS NULL OR (arm_circumference >= 5 AND arm_circumference <= 40)),
  immunization_status TEXT DEFAULT 'Lengkap Sesuai Usia',
  vitamin_a TEXT NOT NULL DEFAULT 'Tidak',
  pmt TEXT NOT NULL DEFAULT 'Tidak',
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_measurements_child_date ON public.child_measurements(child_id, examination_date DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_date ON public.child_measurements(examination_date DESC);

-- 4. Tabel pregnant_mothers (Data Ibu Hamil)
CREATE TABLE IF NOT EXISTS public.pregnant_mothers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik TEXT CHECK (nik IS NULL OR length(trim(nik)) = 16),
  full_name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  address TEXT NOT NULL,
  phone TEXT,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  hpht DATE NOT NULL,
  estimated_delivery_date DATE NOT NULL,
  pregnancy_status TEXT NOT NULL DEFAULT 'aktif' CHECK (pregnancy_status IN ('aktif', 'risiko_tinggi', 'melahirkan', 'selesai')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pregnant_mothers_name ON public.pregnant_mothers(full_name);
CREATE INDEX IF NOT EXISTS idx_pregnant_mothers_status ON public.pregnant_mothers(pregnancy_status);
CREATE INDEX IF NOT EXISTS idx_pregnant_mothers_user ON public.pregnant_mothers(user_id);

-- 5. Tabel pregnancy_checkups (Pemeriksaan Ibu Hamil)
CREATE TABLE IF NOT EXISTS public.pregnancy_checkups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id UUID NOT NULL REFERENCES public.pregnant_mothers(id) ON DELETE CASCADE,
  examination_date DATE NOT NULL DEFAULT CURRENT_DATE,
  gestational_age INTEGER NOT NULL CHECK (gestational_age >= 1 AND gestational_age <= 45),
  blood_pressure TEXT NOT NULL,
  weight NUMERIC(5,2) NOT NULL CHECK (weight >= 25 AND weight <= 200),
  next_checkup_date DATE,
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pregnancy_checkups_mother_date ON public.pregnancy_checkups(mother_id, examination_date DESC);

-- 6. Tabel immunizations (Manajemen Imunisasi Balita)
CREATE TABLE IF NOT EXISTS public.immunizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  vaccine_name TEXT NOT NULL,
  administration_date DATE,
  next_schedule DATE,
  status TEXT NOT NULL DEFAULT 'selesai' CHECK (status IN ('selesai', 'terjadwal', 'tertunda')),
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_immunizations_child_date ON public.immunizations(child_id, administration_date DESC);
CREATE INDEX IF NOT EXISTS idx_immunizations_status ON public.immunizations(status);

-- 7. Tabel posyandu_schedules (Jadwal Kegiatan Posyandu)
CREATE TABLE IF NOT EXISTS public.posyandu_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TEXT NOT NULL,
  location TEXT NOT NULL,
  officer_name TEXT,
  status TEXT NOT NULL DEFAULT 'terjadwal' CHECK (status IN ('terjadwal', 'berlangsung', 'selesai', 'dibatalkan')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schedules_date ON public.posyandu_schedules(event_date ASC);

-- 8. Tabel health_articles (Artikel Edukasi Kesehatan)
CREATE TABLE IF NOT EXISTS public.health_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Gizi Balita',
    'ASI Eksklusif',
    'MPASI',
    'Imunisasi',
    'Pencegahan Stunting',
    'Kesehatan Ibu Hamil',
    'Pola Hidup Bersih dan Sehat',
    'Perkembangan Anak'
  )),
  summary TEXT,
  content TEXT NOT NULL,
  image_url TEXT,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_published BOOLEAN NOT NULL DEFAULT true,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_category ON public.health_articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published ON public.health_articles(published_at DESC);

-- 9. Tabel activity_logs (Log Aktivitas)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  activity TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'umum',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);

-- 10. Tabel posyandu_settings (Pengaturan Identitas Posyandu)
CREATE TABLE IF NOT EXISTS public.posyandu_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  posyandu_name TEXT NOT NULL DEFAULT 'Posyandu Melati Dukuh Gatak 2',
  kelurahan TEXT NOT NULL DEFAULT 'Kelurahan Ngestirejo',
  kapanewon TEXT NOT NULL DEFAULT 'Kapanewon Tanjungsari',
  kabupaten TEXT NOT NULL DEFAULT 'Kabupaten Gunungkidul',
  province TEXT NOT NULL DEFAULT 'Daerah Istimewa Yogyakarta',
  address TEXT NOT NULL DEFAULT 'Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Kab. Gunungkidul, DIY',
  contact_phone TEXT DEFAULT '0812-3456-7890',
  head_kader_name TEXT DEFAULT 'Ibu Sari Rahayu',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.posyandu_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
