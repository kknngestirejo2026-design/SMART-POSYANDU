-- Hapus contoh lama yang ditandai DEMO, lalu masukkan dua contoh balita.
-- Jalankan hanya di proyek Supabase yang memang ingin dibersihkan.
BEGIN;

DELETE FROM public.activity_logs WHERE activity LIKE '[DEMO]%';
DELETE FROM public.health_articles WHERE is_demo = true;
DELETE FROM public.posyandu_schedules WHERE is_demo = true;
DELETE FROM public.immunizations WHERE is_demo = true;
DELETE FROM public.pregnancy_checkups WHERE is_demo = true;
DELETE FROM public.child_measurements WHERE is_demo = true;
DELETE FROM public.pregnant_mothers WHERE is_demo = true;
DELETE FROM public.children WHERE is_demo = true;

INSERT INTO public.children (
  id, registration_number, nik, full_name, birth_place, birth_date, gender,
  mother_name, father_name, address, parent_phone, registration_date, is_active, is_demo
) VALUES
  ('11111111-1111-4111-8111-000000000001', 'CONTOH-GTK2-001', '0000000000000001', 'Contoh Balita 1', 'Gunungkidul', '2025-02-14', 'L', 'Contoh Ibu 1', 'Contoh Ayah 1', 'Dukuh Gatak 2, Ngestirejo', '080000000001', CURRENT_DATE, true, true),
  ('11111111-1111-4111-8111-000000000002', 'CONTOH-GTK2-002', '0000000000000002', 'Contoh Balita 2', 'Gunungkidul', '2024-09-20', 'P', 'Contoh Ibu 2', 'Contoh Ayah 2', 'Dukuh Gatak 2, Ngestirejo', '080000000002', CURRENT_DATE, true, true)
ON CONFLICT (id) DO NOTHING;

COMMIT;
