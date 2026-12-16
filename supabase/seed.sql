-- ============================================================================
-- SMART POSYANDU — Seed Data Demo Lengkap
-- Lokasi: Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari,
--         Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta
--
-- Jalankan file ini di SQL Editor Supabase SETELAH menjalankan 001_initial_schema.sql.
-- Semua data ditandai is_demo = true agar mudah dihapus tanpa memengaruhi data nyata.
-- CATATAN: Data ini bersifat FIKTIF untuk keperluan uji coba & demonstrasi.
-- ============================================================================

BEGIN;

-- Hapus seed lama agar idempoten
DELETE FROM public.activity_logs      WHERE activity LIKE '[DEMO]%';
DELETE FROM public.health_articles    WHERE is_demo = true;
DELETE FROM public.posyandu_schedules WHERE is_demo = true;
DELETE FROM public.immunizations      WHERE is_demo = true;
DELETE FROM public.pregnancy_checkups WHERE is_demo = true;
DELETE FROM public.child_measurements WHERE is_demo = true;
DELETE FROM public.pregnant_mothers   WHERE is_demo = true;
DELETE FROM public.children           WHERE is_demo = true;

-- ============================================================================
-- 1. DATA BALITA (10 Anak)
-- ============================================================================
INSERT INTO public.children (
  id, registration_number, nik, full_name, birth_place, birth_date, gender,
  mother_name, father_name, address, parent_phone,
  registration_date, is_active, is_demo
) VALUES
  ('11111111-1111-4111-8111-000000000001','DEMO-GTK2-001','3403000000000001',
   '[DEMO] Arka Pratama Wijaya','Gunungkidul','2025-02-14','L',
   'Ibu Ratna Sari','Bapak Hendra Wijaya',
   'RT 01/RW 01 Dukuh Gatak 2, Ngestirejo','081200000101','2025-03-10',true,true),

  ('11111111-1111-4111-8111-000000000002','DEMO-GTK2-002','3403000000000002',
   '[DEMO] Naira Putri Azzahra','Gunungkidul','2024-09-20','P',
   'Ibu Dewi Lestari','Bapak Agus Santoso',
   'RT 01/RW 01 Dukuh Gatak 2, Ngestirejo','081200000102','2024-10-12',true,true),

  ('11111111-1111-4111-8111-000000000003','DEMO-GTK2-003','3403000000000003',
   '[DEMO] Bima Sakti Nugroho','Sleman','2024-04-05','L',
   'Ibu Wulan Dari','Bapak Eko Nugroho',
   'RT 02/RW 01 Dukuh Gatak 2, Ngestirejo','081200000103','2024-05-15',true,true),

  ('11111111-1111-4111-8111-000000000004','DEMO-GTK2-004','3403000000000004',
   '[DEMO] Kirana Larasati','Gunungkidul','2023-11-18','P',
   'Ibu Endah Purnama','Bapak Budi Hartono',
   'RT 02/RW 01 Dukuh Gatak 2, Ngestirejo','081200000104','2023-12-20',true,true),

  ('11111111-1111-4111-8111-000000000005','DEMO-GTK2-005','3403000000000005',
   '[DEMO] Rafa Aditya Ramadhan','Gunungkidul','2023-06-11','L',
   'Ibu Siti Aminah','Bapak Fajar Hidayat',
   'RT 03/RW 01 Dukuh Gatak 2, Ngestirejo','081200000105','2023-07-10',true,true),

  ('11111111-1111-4111-8111-000000000006','DEMO-GTK2-006','3403000000000006',
   '[DEMO] Alesha Zahra Maharani','Bantul','2025-05-03','P',
   'Ibu Maya Kusuma','Bapak Dimas Prasetyo',
   'RT 03/RW 01 Dukuh Gatak 2, Ngestirejo','081200000106','2025-06-08',true,true),

  ('11111111-1111-4111-8111-000000000007','DEMO-GTK2-007','3403000000000007',
   '[DEMO] Kenzo Mahendra Putra','Gunungkidul','2022-12-22','L',
   'Ibu Tri Wahyuni','Bapak Slamet Riyadi',
   'RT 04/RW 02 Dukuh Gatak 2, Ngestirejo','081200000107','2023-01-15',true,true),

  ('11111111-1111-4111-8111-000000000008','DEMO-GTK2-008','3403000000000008',
   '[DEMO] Salsa Nabila Ramadhani','Gunungkidul','2022-07-30','P',
   'Ibu Rina Hastuti','Bapak Wahyu Santoso',
   'RT 04/RW 02 Dukuh Gatak 2, Ngestirejo','081200000108','2022-09-05',true,true),

  ('11111111-1111-4111-8111-000000000009','DEMO-GTK2-009','3403000000000009',
   '[DEMO] Zaky Al Farizi','Gunungkidul','2022-03-15','L',
   'Ibu Lestari Ningrum','Bapak Heri Susanto',
   'RT 05/RW 02 Dukuh Gatak 2, Ngestirejo','081200000109','2022-04-20',true,true),

  ('11111111-1111-4111-8111-000000000010','DEMO-GTK2-010','3403000000000010',
   '[DEMO] Fira Aulia Khansa','Gunungkidul','2021-10-08','P',
   'Ibu Sari Dewi','Bapak Teguh Wibowo',
   'RT 05/RW 02 Dukuh Gatak 2, Ngestirejo','081200000110','2021-11-12',true,true)

ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 2. DATA IBU HAMIL (5 Ibu)
-- ============================================================================
INSERT INTO public.pregnant_mothers (
  id, nik, full_name, birth_date, address, phone,
  hpht, estimated_delivery_date, pregnancy_status, is_demo
) VALUES
  ('22222222-2222-4222-8222-000000000001','3403100000000021',
   '[DEMO] Ibu Farida Nuraini','1998-04-12',
   'RT 01/RW 01 Dukuh Gatak 2, Ngestirejo','081300000201',
   '2025-10-05','2026-07-12','aktif',true),

  ('22222222-2222-4222-8222-000000000002','3403100000000022',
   '[DEMO] Ibu Lastri Handayani','1995-08-23',
   'RT 02/RW 01 Dukuh Gatak 2, Ngestirejo','081300000202',
   '2025-11-18','2026-08-25','aktif',true),

  ('22222222-2222-4222-8222-000000000003','3403100000000023',
   '[DEMO] Ibu Windarsih Utami','2000-01-30',
   'RT 03/RW 01 Dukuh Gatak 2, Ngestirejo','081300000203',
   '2025-09-01','2026-06-08','risiko_tinggi',true),

  ('22222222-2222-4222-8222-000000000004','3403100000000024',
   '[DEMO] Ibu Niken Puspitasari','1993-06-05',
   'RT 04/RW 02 Dukuh Gatak 2, Ngestirejo','081300000204',
   '2025-07-20','2026-04-27','aktif',true),

  ('22222222-2222-4222-8222-000000000005','3403100000000025',
   '[DEMO] Ibu Sinta Pradaningrum','1997-11-17',
   'RT 05/RW 02 Dukuh Gatak 2, Ngestirejo','081300000205',
   '2025-06-10','2026-03-17','melahirkan',true)

ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 3. RIWAYAT PEMERIKSAAN BALITA (10 Catatan)
-- ============================================================================
INSERT INTO public.child_measurements (
  id, child_id, examination_date, weight, height,
  head_circumference, arm_circumference,
  immunization_status, vitamin_a, pmt, notes, is_demo
) VALUES
  -- Arka (10 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000001',
   '2025-11-05', 8.2, 71.5, 44.5, 14.0,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true),

  -- Arka (9 bulan di Okt 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000001',
   '2025-10-05', 7.9, 69.8, 44.0, 13.5,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true),

  -- Naira (14 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000002',
   '2025-11-05', 9.1, 76.0, 46.0, 14.5,
   'Lengkap Sesuai Usia','Ya','Tidak',NULL,true),

  -- Bima (19 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000003',
   '2025-11-05', 10.4, 81.5, 47.5, 15.0,
   'Lengkap Sesuai Usia','Tidak','Ya','BB baik, TB sesuai',true),

  -- Kirana (24 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000004',
   '2025-11-05', 11.0, 86.0, 48.0, 15.5,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true),

  -- Rafa (29 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000005',
   '2025-11-05', 12.5, 90.5, 49.0, 16.0,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true),

  -- Alesha (6 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000006',
   '2025-11-05', 7.0, 65.0, 42.5, 13.0,
   'Sebagian','Tidak','Ya','BB perlu dipantau',true),

  -- Kenzo (35 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000007',
   '2025-11-05', 13.8, 95.0, 50.0, 16.5,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true),

  -- Salsa (40 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000008',
   '2025-11-05', 14.5, 99.5, 50.5, 16.5,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true),

  -- Zaky (44 bulan di Nov 2025)
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000009',
   '2025-11-05', 15.2, 103.0, 51.0, 17.0,
   'Lengkap Sesuai Usia','Tidak','Tidak',NULL,true);

-- ============================================================================
-- 4. DATA IMUNISASI (10 Catatan)
-- ============================================================================
INSERT INTO public.immunizations (
  id, child_id, vaccine_name, administration_date, next_schedule, status, notes, is_demo
) VALUES
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000001',
   'Hepatitis B (HB-0)','2025-02-14',NULL,'selesai',NULL,true),
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000001',
   'DPT-HB-Hib 1','2025-04-14','2025-05-14','selesai',NULL,true),
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000001',
   'DPT-HB-Hib 2',NULL,'2025-05-14','terjadwal',NULL,true),

  (gen_random_uuid(),'11111111-1111-4111-8111-000000000002',
   'Hepatitis B (HB-0)','2024-09-20',NULL,'selesai',NULL,true),
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000002',
   'BCG','2024-09-20',NULL,'selesai',NULL,true),
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000002',
   'Campak-Rubella (MR) 1',NULL,'2025-09-20','terjadwal',NULL,true),

  (gen_random_uuid(),'11111111-1111-4111-8111-000000000003',
   'DPT-HB-Hib 1','2024-06-05','2024-07-05','selesai',NULL,true),
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000003',
   'Polio Tetes 1','2024-06-05','2024-07-05','selesai',NULL,true),

  (gen_random_uuid(),'11111111-1111-4111-8111-000000000004',
   'Campak-Rubella (MR) 1','2024-11-18',NULL,'selesai',NULL,true),
  (gen_random_uuid(),'11111111-1111-4111-8111-000000000005',
   'DPT-HB-Hib Booster',NULL,'2024-06-11','tertunda',
   'Orang tua belum membawa anak ke Posyandu',true);

-- ============================================================================
-- 5. JADWAL POSYANDU (3 Kegiatan)
-- ============================================================================
INSERT INTO public.posyandu_schedules (
  id, title, description, event_date, event_time, location,
  officer_name, status, is_demo
) VALUES
  ('33333333-3333-4333-8333-000000000001',
   '[DEMO] Penimbangan & Pemeriksaan Balita Rutin Desember 2025',
   'Penimbangan rutin bulanan, pemeriksaan tumbuh kembang balita, pemberian vitamin A (Agustus & Februari), dan konsultasi gizi bagi orang tua.',
   '2025-12-10','08:00',
   'Balai Padukuhan Gatak 2, Ngestirejo, Tanjungsari, Gunungkidul',
   'Ibu Sari Rahayu & Tim Kader','terjadwal',true),

  ('33333333-3333-4333-8333-000000000002',
   '[DEMO] Pemeriksaan Ibu Hamil & Penyuluhan Gizi',
   'Pemeriksaan rutin ibu hamil oleh bidan desa, penyuluhan gizi untuk ibu hamil, dan konsultasi kehamilan risiko tinggi.',
   '2025-12-17','09:00',
   'Balai Padukuhan Gatak 2, Ngestirejo, Tanjungsari, Gunungkidul',
   'Bidan Desa Ngestirejo & Kader Posyandu','terjadwal',true),

  ('33333333-3333-4333-8333-000000000003',
   '[DEMO] Penimbangan Rutin November 2025',
   'Penimbangan balita dan pencatatan pertumbuhan pada Kartu Menuju Sehat (KMS).',
   '2025-11-12','08:00',
   'Balai Padukuhan Gatak 2, Ngestirejo, Tanjungsari, Gunungkidul',
   'Ibu Sari Rahayu','selesai',true)

ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 6. ARTIKEL EDUKASI KESEHATAN (5 Artikel)
-- ============================================================================
INSERT INTO public.health_articles (
  id, title, category, summary, content,
  published_at, is_published, is_demo
) VALUES
  ('44444444-4444-4444-8444-000000000001',
   '[DEMO] Pentingnya Pemantauan Tumbuh Kembang Balita di Posyandu',
   'Gizi Balita',
   'Memantau tumbuh kembang balita setiap bulan di Posyandu membantu mendeteksi masalah gizi sejak dini.',
   'Pemantauan tumbuh kembang balita adalah salah satu layanan utama Posyandu. Dengan menimbang dan mengukur tinggi badan anak setiap bulan, kader dan orang tua dapat memantau apakah pertumbuhan anak sesuai dengan standar kurva WHO.

Jika berat badan anak tidak naik selama dua bulan berturut-turut (N2T — Tidak Naik dua kali), orang tua disarankan segera berkonsultasi dengan bidan desa atau tenaga kesehatan di Puskesmas Tanjungsari.

**Yang perlu dibawa ke Posyandu:**
- Buku KIA (Kesehatan Ibu dan Anak)
- Kartu Menuju Sehat (KMS)
- Bayi/balita dalam kondisi sehat

**Manfaat rutin ke Posyandu:**
1. Deteksi dini stunting dan kurang gizi
2. Mendapatkan imunisasi lengkap sesuai usia
3. Mendapat vitamin A setiap Februari dan Agustus
4. Konsultasi gratis dengan kader dan bidan

Ingat: Posyandu buka setiap bulan — jangan lewatkan!',
   NOW() - INTERVAL '10 days', true, true),

  ('44444444-4444-4444-8444-000000000002',
   '[DEMO] Pemberian ASI Eksklusif: Hak Bayi, Kewajiban Ibu',
   'ASI Eksklusif',
   'ASI eksklusif selama 6 bulan memberikan perlindungan terbaik bagi bayi dari penyakit dan mendukung kecerdasan.',
   'ASI eksklusif adalah pemberian ASI saja kepada bayi tanpa tambahan makanan atau minuman apapun (termasuk air putih) selama 6 bulan penuh.

**Manfaat ASI eksklusif bagi bayi:**
- Mengandung zat kekebalan tubuh yang melindungi dari infeksi
- Mendukung perkembangan otak dan kecerdasan
- Mengurangi risiko diare dan infeksi saluran napas
- Membantu pertumbuhan berat badan yang optimal

**Tips agar ASI lancar:**
1. Susui bayi sesering mungkin (8-12 kali sehari)
2. Pastikan posisi menyusui yang benar
3. Ibu makan makanan bergizi dan cukup minum air
4. Hindari stres berlebihan

Jika ada kendala dalam menyusui, jangan ragu konsultasi dengan bidan desa Ngestirejo atau datang ke Puskesmas Tanjungsari.',
   NOW() - INTERVAL '8 days', true, true),

  ('44444444-4444-4444-8444-000000000003',
   '[DEMO] MPASI: Panduan Makanan Pendamping ASI yang Tepat',
   'MPASI',
   'MPASI diberikan mulai usia 6 bulan. Ketahui jenis makanan, tekstur, dan frekuensi yang tepat sesuai usia bayi.',
   'MPASI (Makanan Pendamping ASI) mulai diberikan saat bayi berusia 6 bulan, karena ASI saja sudah tidak mencukupi kebutuhan nutrisi yang terus bertambah.

**Panduan tekstur MPASI sesuai usia:**
- **6–8 bulan:** Bubur halus, puree buah/sayur
- **9–11 bulan:** Makanan lembek dicincang halus
- **12 bulan ke atas:** Makanan keluarga yang telah dimodifikasi

**Prinsip MPASI yang baik (menu 4 bintang):**
1. ⭐ Karbohidrat: nasi, jagung, ubi
2. ⭐ Protein hewani: telur, ikan, ayam, daging
3. ⭐ Protein nabati: tahu, tempe, kacang-kacangan
4. ⭐ Sayur & buah: bayam, wortel, pisang, pepaya

Hindari garam, gula, dan penyedap rasa pada MPASI bayi di bawah 1 tahun. Konsultasikan menu MPASI dengan kader Posyandu atau bidan desa.',
   NOW() - INTERVAL '6 days', true, true),

  ('44444444-4444-4444-8444-000000000004',
   '[DEMO] Stunting: Kenali, Cegah, dan Atasi Sejak Dini',
   'Pencegahan Stunting',
   'Stunting bukan hanya soal tinggi badan, tapi juga berdampak pada kecerdasan dan kesehatan jangka panjang anak.',
   'Stunting adalah kondisi gagal tumbuh pada anak akibat kekurangan gizi kronis, terutama pada 1.000 hari pertama kehidupan (sejak dalam kandungan hingga usia 2 tahun).

**Tanda-tanda anak berisiko stunting:**
- Tinggi/panjang badan jauh di bawah rata-rata anak seusianya
- Berat badan tidak naik selama beberapa bulan
- Perkembangan motorik dan bicara terlambat

**Pencegahan stunting dimulai dari:**
1. **Ibu hamil:** Makan makanan bergizi, konsumsi tablet tambah darah, rutin ANC
2. **Bayi 0–6 bulan:** ASI eksklusif tanpa tambahan apapun
3. **Usia 6–24 bulan:** MPASI bergizi seimbang dan beragam
4. **Semua usia:** Lingkungan bersih, air minum aman, sanitasi baik

**Peran Posyandu dalam mencegah stunting:**
- Pemantauan pertumbuhan bulanan
- Pemberian vitamin A dan suplemen gizi
- Penyuluhan gizi dan PHBS

Jika anak Anda menunjukkan tanda-tanda stunting, segera konsultasi ke Puskesmas Tanjungsari.',
   NOW() - INTERVAL '4 days', true, true),

  ('44444444-4444-4444-8444-000000000005',
   '[DEMO] Jadwal Imunisasi Lengkap Bayi dan Anak Indonesia',
   'Imunisasi',
   'Imunisasi adalah hak anak dan kewajiban orang tua. Ketahui jadwal dan jenis vaksin yang wajib diberikan.',
   'Imunisasi melindungi anak dari penyakit berbahaya yang dapat dicegah dengan vaksin (PD3I). Program imunisasi dasar lengkap diberikan gratis di Posyandu dan Puskesmas.

**Jadwal imunisasi dasar lengkap (0–24 bulan):**

| Usia | Vaksin |
|------|--------|
| Lahir | Hepatitis B (HB-0), Polio Tetes |
| 1 bulan | BCG, Polio 1 |
| 2 bulan | DPT-HB-Hib 1, Polio 2, PCV 1 |
| 3 bulan | DPT-HB-Hib 2, Polio 3, PCV 2 |
| 4 bulan | DPT-HB-Hib 3, Polio 4, IPV, PCV 3 |
| 9 bulan | Campak-Rubella (MR) |
| 18 bulan | DPT-HB-Hib Booster, MR Lanjutan |

**Penting diingat:**
- Catat setiap imunisasi di Buku KIA
- Datang tepat waktu sesuai jadwal
- Imunisasi aman meski anak sedang pilek ringan
- Jangan lewatkan imunisasi — lindungi anak Anda!

Bawa Buku KIA ke Posyandu Dukuh Gatak 2 setiap bulan untuk pemantauan.',
   NOW() - INTERVAL '2 days', true, true)

ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 7. LOG AKTIVITAS DEMO
-- ============================================================================
INSERT INTO public.activity_logs (user_id, activity, category)
VALUES
  (NULL, '[DEMO] Seed data demo berhasil dimuat ke Supabase', 'sistem');

COMMIT;

-- ============================================================================
-- SELESAI. Data demo siap digunakan.
-- Untuk menghapus semua data demo:
--   DELETE FROM public.children WHERE is_demo = true;
--   (cascade akan menghapus measurements, immunizations, dst. otomatis)
-- ============================================================================
