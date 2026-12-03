-- ============================================================================
-- SMART POSYANDU - Data DEMO (Fiktif untuk Pengujian Aplikasi)
-- PERHATIAN: Seluruh data di bawah ini adalah DATA DEMO FIKTIF dan bukan data
-- medis atau kependudukan masyarakat asli.
-- ============================================================================

-- 1. 10 Data Balita DEMO
INSERT INTO public.children (
  id, registration_number, nik, full_name, birth_place, birth_date, gender,
  mother_name, father_name, address, parent_phone, registration_date, is_active, is_demo
) VALUES
  ('11111111-1111-4111-8111-000000000001', 'DEMO-GTK2-001', '3403000000000001', '[DEMO] Arka Pratama Wijaya', 'Gunungkidul', '2025-02-14', 'L', 'Ibu Ratna Sari', 'Bapak Hendra Wijaya', 'RT 01 / RW 01 Dukuh Gatak 2, Ngestirejo', '081200000101', '2025-03-10', true, true),
  ('11111111-1111-4111-8111-000000000002', 'DEMO-GTK2-002', '3403000000000002', '[DEMO] Naira Putri Azzahra', 'Gunungkidul', '2024-09-20', 'P', 'Ibu Dewi Lestari', 'Bapak Agus Santoso', 'RT 01 / RW 01 Dukuh Gatak 2, Ngestirejo', '081200000102', '2024-10-12', true, true),
  ('11111111-1111-4111-8111-000000000003', 'DEMO-GTK2-003', '3403000000000003', '[DEMO] Bima Sakti Nugroho', 'Sleman', '2024-04-05', 'L', 'Ibu Wulan Dari', 'Bapak Eko Nugroho', 'RT 02 / RW 01 Dukuh Gatak 2, Ngestirejo', '081200000103', '2024-05-15', true, true),
  ('11111111-1111-4111-8111-000000000004', 'DEMO-GTK2-004', '3403000000000004', '[DEMO] Kirana Larasati', 'Gunungkidul', '2023-11-18', 'P', 'Ibu Endah Purnama', 'Bapak Budi Hartono', 'RT 02 / RW 01 Dukuh Gatak 2, Ngestirejo', '081200000104', '2023-12-20', true, true),
  ('11111111-1111-4111-8111-000000000005', 'DEMO-GTK2-005', '3403000000000005', '[DEMO] Rafa Aditya Ramadhan', 'Gunungkidul', '2023-06-11', 'L', 'Ibu Siti Aminah', 'Bapak Fajar Hidayat', 'RT 03 / RW 01 Dukuh Gatak 2, Ngestirejo', '081200000105', '2023-07-10', true, true),
  ('11111111-1111-4111-8111-000000000006', 'DEMO-GTK2-006', '3403000000000006', '[DEMO] Alesha Zahra Maharani', 'Bantul', '2025-05-03', 'P', 'Ibu Maya Kusuma', 'Bapak Dimas Prasetyo', 'RT 03 / RW 01 Dukuh Gatak 2, Ngestirejo', '081200000106', '2025-06-08', true, true),
  ('11111111-1111-4111-8111-000000000007', 'DEMO-GTK2-007', '3403000000000007', '[DEMO] Kenzo Mahendra Putra', 'Gunungkidul', '2022-12-22', 'L', 'Ibu Tri Wahyuni', 'Bapak Slamet Riyadi', 'RT 04 / RW 02 Dukuh Gatak 2, Ngestirejo', '081200000107', '2023-01-15', true, true),
  ('11111111-1111-4111-8111-000000000008', 'DEMO-GTK2-008', '3403000000000008', '[DEMO] Salma Khairunnisa', 'Gunungkidul', '2024-01-30', 'P', 'Ibu Nurul Hidayah', 'Bapak Wahyu Saputra', 'RT 04 / RW 02 Dukuh Gatak 2, Ngestirejo', '081200000108', '2024-02-20', true, true),
  ('11111111-1111-4111-8111-000000000009', 'DEMO-GTK2-009', '3403000000000009', '[DEMO] Gilang Ramadhan', 'Gunungkidul', '2022-07-09', 'L', 'Ibu Yanti Susanti', 'Bapak Joko Susilo', 'RT 05 / RW 02 Dukuh Gatak 2, Ngestirejo', '081200000109', '2022-08-14', true, true),
  ('11111111-1111-4111-8111-000000000010', 'DEMO-GTK2-010', '3403000000000010', '[DEMO] Humaira Sekar Ayu', 'Gunungkidul', '2025-08-19', 'P', 'Ibu Rina Kartika', 'Bapak Teguh Wibowo', 'RT 05 / RW 02 Dukuh Gatak 2, Ngestirejo', '081200000110', '2025-09-12', true, true)
ON CONFLICT (id) DO NOTHING;

-- 2. 5 Data Ibu Hamil DEMO
INSERT INTO public.pregnant_mothers (
  id, nik, full_name, birth_date, address, phone, hpht, estimated_delivery_date, pregnancy_status, is_demo
) VALUES
  ('22222222-2222-4222-8222-000000000001', '3403000000000101', '[DEMO] Ibu Anggun Permatasari', '1997-04-12', 'RT 01 / RW 01 Dukuh Gatak 2, Ngestirejo', '081300000201', '2026-05-10', '2027-02-14', 'aktif', true),
  ('22222222-2222-4222-8222-000000000002', '3403000000000102', '[DEMO] Ibu Melati Kusumawati', '1995-08-25', 'RT 02 / RW 01 Dukuh Gatak 2, Ngestirejo', '081300000202', '2026-04-02', '2027-01-07', 'aktif', true),
  ('22222222-2222-4222-8222-000000000003', '3403000000000103', '[DEMO] Ibu Fitri Handayani', '1991-11-03', 'RT 03 / RW 01 Dukuh Gatak 2, Ngestirejo', '081300000203', '2026-06-15', '2027-03-22', 'risiko_tinggi', true),
  ('22222222-2222-4222-8222-000000000004', '3403000000000104', '[DEMO] Ibu Nadia Puspita', '1999-01-19', 'RT 04 / RW 02 Dukuh Gatak 2, Ngestirejo', '081300000204', '2026-07-20', '2027-04-26', 'aktif', true),
  ('22222222-2222-4222-8222-000000000005', '3403000000000105', '[DEMO] Ibu Kartini Rahmawati', '1994-06-30', 'RT 05 / RW 02 Dukuh Gatak 2, Ngestirejo', '081300000205', '2026-03-18', '2026-12-23', 'aktif', true)
ON CONFLICT (id) DO NOTHING;

-- 3. 10 Riwayat Pemeriksaan Balita DEMO
INSERT INTO public.child_measurements (
  id, child_id, examination_date, weight, height, head_circumference, arm_circumference, immunization_status, vitamin_a, pmt, notes, is_demo
) VALUES
  ('33333333-3333-4333-8333-000000000001', '11111111-1111-4111-8111-000000000001', '2026-10-10', 10.60, 81.5, 47.2, 15.1, 'Lengkap Sesuai Usia', 'Kapsul Merah', 'PMT Lokal (Telur & Bubur Kacang Hijau)', '[DEMO] Nafsu makan baik, aktif bergerak.', true),
  ('33333333-3333-4333-8333-000000000002', '11111111-1111-4111-8111-000000000001', '2026-11-12', 10.90, 82.8, 47.5, 15.3, 'Lengkap Sesuai Usia', 'Tidak', 'Biskuit Balita', '[DEMO] Kenaikan berat badan +300 gram.', true),
  ('33333333-3333-4333-8333-000000000003', '11111111-1111-4111-8111-000000000002', '2026-10-10', 11.40, 86.2, 47.8, 15.5, 'Lengkap Sesuai Usia', 'Kapsul Merah', 'PMT Lokal (Telur & Bubur Kacang Hijau)', '[DEMO] Pertumbuhan sesuai kurva WHO.', true),
  ('33333333-3333-4333-8333-000000000004', '11111111-1111-4111-8111-000000000002', '2026-11-12', 11.70, 87.1, 48.0, 15.7, 'Lengkap Sesuai Usia', 'Tidak', 'Biskuit Balita', '[DEMO] Kondisi sehat dan ceria.', true),
  ('33333333-3333-4333-8333-000000000005', '11111111-1111-4111-8111-000000000003', '2026-11-12', 12.10, 90.4, 48.5, 15.4, 'Lengkap Sesuai Usia', 'Tidak', 'PMT Lokal (Puding Susu & Buah)', '[DEMO] Berat badan stabil.', true),
  ('33333333-3333-4333-8333-000000000006', '11111111-1111-4111-8111-000000000004', '2026-11-12', 10.50, 86.5, 47.4, 13.8, 'Lengkap Sesuai Usia', 'Tidak', 'PMT Lokal (Telur & Bubur Kacang Hijau)', '[DEMO] Perlu pemantauan asupan gizi protein hewani.', true),
  ('33333333-3333-4333-8333-000000000007', '11111111-1111-4111-8111-000000000005', '2026-11-12', 14.80, 99.0, 49.5, 16.4, 'Lengkap Sesuai Usia', 'Tidak', 'Biskuit Balita', '[DEMO] Pertumbuhan baik.', true),
  ('33333333-3333-4333-8333-000000000008', '11111111-1111-4111-8111-000000000006', '2026-11-12', 9.30, 77.8, 45.6, 14.6, 'Terjadwal Booster', 'Kapsul Merah', 'PMT Lokal (Bubur Kacang Hijau)', '[DEMO] MPASI berjalan lancar.', true),
  ('33333333-3333-4333-8333-000000000009', '11111111-1111-4111-8111-000000000008', '2026-11-12', 12.60, 92.5, 48.3, 15.9, 'Lengkap Sesuai Usia', 'Tidak', 'Biskuit Balita', '[DEMO] Tinggi dan berat badan ideal.', true),
  ('33333333-3333-4333-8333-000000000010', '11111111-1111-4111-8111-000000000010', '2026-11-12', 8.90, 75.2, 44.8, 14.2, 'Lengkap Sesuai Usia', 'Kapsul Biru', 'PMT Lokal (Telur & Bubur Kacang Hijau)', '[DEMO] Aktif merespons stimulasi.', true)
ON CONFLICT (id) DO NOTHING;

-- Pemeriksaan Ibu Hamil DEMO
INSERT INTO public.pregnancy_checkups (
  id, mother_id, examination_date, gestational_age, blood_pressure, weight, next_checkup_date, notes, is_demo
) VALUES
  ('44444444-4444-4444-8444-000000000001', '22222222-2222-4222-8222-000000000001', '2026-11-12', 27, '115/75', 58.50, '2026-12-12', '[DEMO] Kondisi janin aktif, tablet tambah darah rutin diminum.', true),
  ('44444444-4444-4444-8444-000000000002', '22222222-2222-4222-8222-000000000002', '2026-11-12', 32, '120/80', 64.00, '2026-12-12', '[DEMO] Persiapan persalinan dan kelas ibu hamil.', true),
  ('44444444-4444-4444-8444-000000000003', '22222222-2222-4222-8222-000000000003', '2026-11-12', 21, '135/85', 67.20, '2026-12-05', '[DEMO] Tekanan darah sedikit meningkat, dianjurkan kontrol ke Puskesmas Tanjungsari.', true)
ON CONFLICT (id) DO NOTHING;

-- 4. 10 Data Imunisasi DEMO
INSERT INTO public.immunizations (
  id, child_id, vaccine_name, administration_date, next_schedule, status, notes, is_demo
) VALUES
  ('55555555-5555-4555-8555-000000000001', '11111111-1111-4111-8111-000000000001', 'Campak-Rubella (MR) Lanjutan', '2026-08-15', '2027-02-15', 'selesai', '[DEMO] Tidak ada KIPI, anak sehat.', true),
  ('55555555-5555-4555-8555-000000000002', '11111111-1111-4111-8111-000000000001', 'DPT-HB-Hib Booster', NULL, '2026-12-15', 'terjadwal', '[DEMO] Jadwal imunisasi lanjutan di Balai Dukuh Gatak 2.', true),
  ('55555555-5555-4555-8555-000000000003', '11111111-1111-4111-8111-000000000002', 'DPT-HB-Hib 4 (Booster)', '2026-04-18', NULL, 'selesai', '[DEMO] Imunisasi dasar dan lanjutan lengkap.', true),
  ('55555555-5555-4555-8555-000000000004', '11111111-1111-4111-8111-000000000003', 'MR (Campak-Rubella) 2', '2026-05-10', NULL, 'selesai', '[DEMO] Pemberian berjalan lancar.', true),
  ('55555555-5555-4555-8555-000000000005', '11111111-1111-4111-8111-000000000004', 'Polio IPV 2', '2025-12-10', NULL, 'selesai', '[DEMO] Sudah tercatat di buku KIA.', true),
  ('55555555-5555-4555-8555-000000000006', '11111111-1111-4111-8111-000000000005', 'PCV 3', '2025-07-12', NULL, 'selesai', '[DEMO] Imunisasi PCV lengkap.', true),
  ('55555555-5555-4555-8555-000000000007', '11111111-1111-4111-8111-000000000006', 'Campak-Rubella (MR) 1', '2026-03-14', '2026-12-15', 'selesai', '[DEMO] Dijadwalkan DPT-HB-Hib booster berikutnya.', true),
  ('55555555-5555-4555-8555-000000000008', '11111111-1111-4111-8111-000000000006', 'DPT-HB-Hib Lanjutan', NULL, '2026-12-15', 'terjadwal', '[DEMO] Siapkan buku KIA saat datang.', true),
  ('55555555-5555-4555-8555-000000000009', '11111111-1111-4111-8111-000000000008', 'DPT-HB-Hib 4', '2025-09-10', NULL, 'selesai', '[DEMO] Selesai tepat waktu.', true),
  ('55555555-5555-4555-8555-000000000010', '11111111-1111-4111-8111-000000000010', 'Campak-Rubella (MR) 1', '2026-09-12', '2026-12-15', 'selesai', '[DEMO] Selanjutnya pantau tumbuh kembang di Posyandu.', true)
ON CONFLICT (id) DO NOTHING;

-- 5. 3 Jadwal Posyandu DEMO
INSERT INTO public.posyandu_schedules (
  id, title, description, event_date, event_time, location, officer_name, status, is_demo
) VALUES
  ('66666666-6666-4666-8666-000000000001', '[DEMO] Posyandu Rutin Balita & Ibu Hamil Bulan Desember', 'Penimbangan berat badan, pengukuran tinggi/panjang badan, pemeriksaan ibu hamil, pemberian PMT lokal, dan layanan imunisasi bersama Bidan Desa Ngestirejo.', '2026-12-15', '08:30 - 11:30 WIB', 'Balai Dukuh Gatak 2, Kelurahan Ngestirejo', 'Ibu Sari Rahayu & Bidan Desa Ngestirejo', 'terjadwal', true),
  ('66666666-6666-4666-8666-000000000002', '[DEMO] Kelas Ibu Hamil & Penyuluhan MPASI Lokal', 'Edukasi gizi seimbang berbahan pangan lokal Gunungkidul serta senam ringan ibu hamil.', '2026-12-22', '09:00 - 11:00 WIB', 'Rumah Kader RT 02 Dukuh Gatak 2', 'Kader Posyandu & Tim KKN Ngestirejo', 'terjadwal', true),
  ('66666666-6666-4666-8666-000000000003', '[DEMO] Posyandu Rutin Bulan November & Sweeping Vitamin A', 'Pelayanan penimbangan bulanan dan evaluasi tumbuh kembang balita Dukuh Gatak 2.', '2026-11-12', '08:30 - 11:30 WIB', 'Balai Dukuh Gatak 2, Kelurahan Ngestirejo', 'Ibu Sari Rahayu & Kader Gatak 2', 'selesai', true)
ON CONFLICT (id) DO NOTHING;

-- 6. 5 Artikel Edukasi DEMO
INSERT INTO public.health_articles (
  id, title, category, summary, content, published_at, is_published, is_demo
) VALUES
  ('77777777-7777-4777-8777-000000000001', '[DEMO] Mengenal Stunting dan Cara Pencegahannya Sejak 1000 HPK', 'Pencegahan Stunting', 'Panduan praktis bagi orang tua di Dukuh Gatak 2 untuk mencegah stunting melalui gizi seimbang, sanitasi bersih, dan pemantauan rutin di Posyandu.', 'Stunting adalah kondisi gagal tumbuh pada anak balita akibat kekurangan gizi kronis terutama pada 1.000 Hari Pertama Kehidupan (HPK), yaitu sejak janin dalam kandungan hingga anak berusia 2 tahun.\n\nLangkah sederhana pencegahan stunting di keluarga:\n1. Ibu hamil rutin memeriksakan kehamilan minimal 6 kali dan mengonsumsi Tablet Tambah Darah (TTD).\n2. Memberikan Inisiasi Menyusu Dini (IMD) dan ASI Eksklusif selama 6 bulan penuh.\n3. Memberikan MPASI bergizi lengkap kaya protein hewani (telur, ikan, daging ayam, hati ayam) mulai usia 6 bulan.\n4. Rutin membawa balita ke Posyandu Dukuh Gatak 2 setiap bulan untuk menimbang berat badan dan mengukur tinggi badan.\n5. Menjaga kebersihan lingkungan, mencuci tangan dengan sabun, dan menggunakan air bersih.', '2026-11-01T08:00:00Z', true, true),
  ('77777777-7777-4777-8777-000000000002', '[DEMO] Panduan MPASI Bergizi Berbahan Pangan Lokal Gunungkidul', 'MPASI', 'Menu MPASI lezat, murah, dan bergizi tinggi menggunakan bahan pangan lokal seperti telur, tempe, ikan lele, bayam, dan labu kuning.', 'Setelah usia 6 bulan, ASI saja tidak lagi mencukupi seluruh kebutuhan gizi bayi sehingga perlu diberikan Makanan Pendamping ASI (MPASI) yang tepat waktu, adekuat, aman, dan diberikan dengan cara yang benar.\n\nTips menyusun MPASI ramah keluarga:\n- Utamakan protein hewani setiap kali makan (1 butir telur atau ikan segar).\n- Tambahkan sumber karbohidrat (nasi lembek, kentang, atau singkong halus) serta lemak tambahan (minyak kelapa/minyak sayur/santan).\n- Perkenalkan sayuran dan buah secara bertahap.\n- Hindari penambahan gula dan garam berlebih pada bayi di bawah 1 tahun.\n- Sesuaikan tekstur makanan dengan usia bayi: lumat halus (6-8 bulan), cincang kasar (9-11 bulan), hingga makanan keluarga (12+ bulan).', '2026-11-08T08:00:00Z', true, true),
  ('77777777-7777-4777-8777-000000000003', '[DEMO] Manfaat ASI Eksklusif 6 Bulan Pertama bagi Tumbuh Kembang Bayi', 'ASI Eksklusif', 'ASI mengandung seluruh zat gizi dan antibodi alami terbaik untuk melindungi bayi dari infeksi dan mendukung perkembangan otak.', 'ASI Eksklusif berarti bayi hanya menerima ASI saja tanpa tambahan makanan atau minuman lain (termasuk air putih) sejak lahir hingga usia 6 bulan, kecuali obat atau vitamin atas anjuran dokter.\n\nKeunggulan ASI Eksklusif:\n1. Mengandung kolostrum kaya antibodi pada hari-hari pertama kelahiran.\n2. Mudah dicerna oleh lambung bayi dan selalu higienis.\n3. Mengurangi risiko diare, infeksi saluran pernapasan, dan alergi.\n4. Mempererat ikatan emosional (bonding) antara ibu dan bayi.\n5. Membantu pemulihan ibu pasca persalinan secara alami.', '2026-11-14T08:00:00Z', true, true),
  ('77777777-7777-4777-8777-000000000004', '[DEMO] Jadwal Imunisasi Dasar Lengkap yang Wajib Diketahui Orang Tua', 'Imunisasi', 'Imunisasi melindungi balita dari penyakit berbahaya yang dapat dicegah seperti campak, polio, difteri, pertusis, dan hepatitis B.', 'Imunisasi merupakan hak anak untuk mendapatkan kekebalan tubuh terhadap penyakit menular yang berbahaya.\n\nJadwal ringkas imunisasi dasar:\n- Baru lahir (<24 jam): Hepatitis B (HB-0)\n- Usia 1 bulan: BCG dan Polio Tetes 1\n- Usia 2, 3, 4 bulan: DPT-HB-Hib 1-3, Polio Tetes 2-4, PCV, dan Rotavirus\n- Usia 9 bulan: Campak-Rubella (MR) 1\n- Usia 18 bulan: DPT-HB-Hib Lanjutan dan MR Lanjutan\n\nSelalu bawa Buku KIA saat datang ke Posyandu atau Puskesmas Tanjungsari agar riwayat imunisasi tercatat rapi.', '2026-11-20T08:00:00Z', true, true),
  ('77777777-7777-4777-8777-000000000005', '[DEMO] Menjaga Kesehatan Ibu Hamil dan Tanda Bahaya yang Perlu Diwaspadai', 'Kesehatan Ibu Hamil', 'Pentingnya pemeriksaan kehamilan rutin (ANC), asupan zat besi, serta mengenali tanda bahaya kehamilan sejak dini.', 'Kehamilan yang sehat merupakan awal dari generasi yang sehat dan cerdas di Dukuh Gatak 2.\n\nHal penting bagi ibu hamil:\n- Periksa kehamilan secara rutin ke bidan/Puskesmas minimal 6 kali selama hamil.\n- Minum Tablet Tambah Darah (TTD) minimal 90 tablet selama kehamilan untuk mencegah anemia.\n- Penuhi asupan cairan dan makanan bergizi seimbang.\n\nSegera konsultasikan ke bidan atau tenaga kesehatan terdekat jika mengalami: perdarahan, sakit kepala hebat, pandangan kabur, bengkak pada wajah/tangan, demam tinggi, atau gerakan janin berkurang.', '2026-11-25T08:00:00Z', true, true)
ON CONFLICT (id) DO NOTHING;

-- 7. Log Aktivitas Awal DEMO
INSERT INTO public.activity_logs (activity, category, created_at) VALUES
  ('[DEMO] Pencatatan 8 pemeriksaan balita pada Posyandu Bulan November di Balai Dukuh Gatak 2', 'pemeriksaan', '2026-11-12T10:30:00Z'),
  ('[DEMO] Penjadwalan kegiatan Posyandu Rutin Bulan Desember 2026', 'jadwal', '2026-11-28T09:15:00Z'),
  ('[DEMO] Publikasi artikel edukasi Pencegahan Stunting Sejak 1000 HPK', 'edukasi', '2026-11-29T14:00:00Z');
