# SMART POSYANDU

**Sistem Informasi dan Monitoring Pelayanan Posyandu**  
**Lokasi:** Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta

Aplikasi mobile website berbasis web responsif (mobile-first) yang dibuat sebagai program kerja Kuliah Kerja Nyata (KKN) untuk membantu kader Posyandu dan masyarakat dalam digitalisasi administrasi, pencatatan pemeriksaan balita, pemantauan grafik tumbuh kembang standar WHO, pendataan ibu hamil, pencatatan imunisasi, jadwal kegiatan, edukasi kesehatan, serta pembuatan laporan otomatis PDF/Excel.

---

## Teknologi yang Digunakan

- **Frontend Framework:** Next.js 15 (App Router) + React 19
- **Bahasa:** TypeScript
- **Styling & UI:** Tailwind CSS, Radix UI primitives (gaya shadcn/ui), Sonner (notifikasi toast)
- **Ikon:** Lucide React
- **Grafik & Visualisasi:** Recharts (termasuk kurva referensi WHO BB/U dan TB/U)
- **Backend, Auth, Database & Storage:** Supabase (Auth, PostgreSQL + Row Level Security, Storage)
- **Export Laporan:** jsPDF + jspdf-autotable (PDF), SheetJS / xlsx (Excel), dan Print CSS
- **Deployment:** Vercel

---

## Fitur Utama & Hak Akses (Role-Based Access Control)

1. **Admin Posyandu**
   - Mengelola seluruh data pengguna & peran kader (`profiles`)
   - Mengelola pengaturan identitas Posyandu (`posyandu_settings`)
   - Akses penuh seluruh data balita, pemeriksaan, ibu hamil, imunisasi, jadwal, edukasi, dan laporan PDF/Excel
2. **Kader Posyandu**
   - Mengelola data balita & ibu hamil
   - Mencatat pemeriksaan balita (BB, TB, lingkar kepala, LILA, vitamin A, PMT) & pemeriksaan ibu hamil
   - Mencatat imunisasi balita dan timeline
   - Mengelola jadwal kegiatan Posyandu & artikel edukasi
   - Membuat serta mengekspor laporan harian/bulanan/tahunan (PDF, Excel, Print)
3. **Orang Tua / Wali**
   - Melihat data anak miliknya saja (dibatasi melalui kebijakan RLS `parent_user_id = auth.uid()`)
   - Melihat riwayat pemeriksaan, grafik pertumbuhan WHO, dan timeline imunisasi anak miliknya
   - Melihat jadwal Posyandu yang akan datang dan membaca artikel edukasi kesehatan

> **Catatan Keamanan & Privasi:**  
> - NIK disamarkan pada tampilan daftar dan dibatasi aksesnya.  
> - Indikator pertumbuhan WHO bersifat pemantauan **non-diagnostik**; apabila ditemukan nilai di luar rentang referensi `-2 SD` s/d `+2 SD`, aplikasi menampilkan imbauan untuk berkonsultasi dengan bidan desa atau tenaga kesehatan.  
> - Supabase Service Role Key **tidak pernah** diletakkan di kode frontend.

---

## Cara Menjalankan Aplikasi Secara Lokal

1. **Clone / masuk ke direktori proyek** dan install dependensi:
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables**  
   Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Isi dengan URL dan Anon/Publishable Key proyek Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```
   > **Mode Preview Demo Lokal:** Jika `.env.local` belum diisi, aplikasi otomatis berjalan dalam **Mode Preview Demo Lokal** menggunakan data fiktif `[DEMO]` yang tersimpan di browser (`localStorage`), sehingga seluruh fitur dan peran (Admin, Kader, Orang Tua) tetap dapat diuji langsung.

3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser atau tampilan perangkat mobile (DevTools Responsive Mode).

---

## Cara Menghubungkan Supabase & Menjalankan SQL Migration

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka menu **SQL Editor** pada dashboard Supabase, lalu jalankan file migration secara berurutan:
   1. `supabase/migrations/001_schema.sql` — Membuat seluruh tabel (`profiles`, `children`, `child_measurements`, `pregnant_mothers`, `pregnancy_checkups`, `immunizations`, `posyandu_schedules`, `health_articles`, `activity_logs`, `posyandu_settings`), relasi foreign key, constraint, dan index.
   2. `supabase/migrations/002_rls_policies.sql` — Mengaktifkan Row Level Security (RLS) dan kebijakan akses ketat untuk Admin, Kader, dan Orang Tua.
   3. `supabase/migrations/003_storage_and_triggers.sql` — Membuat trigger otomatis `handle_new_user()`, trigger `updated_at`, serta Storage bucket `child-photos` (privat) dan `article-images` (publik).
3. *(Opsional untuk Pengujian)* Jalankan `supabase/seed_demo.sql` di SQL Editor untuk mengisi data fiktif bertanda `[DEMO]` (10 balita, 5 ibu hamil, 10 pemeriksaan balita, 3 pemeriksaan ibu hamil, 10 imunisasi, 3 jadwal Posyandu, 5 artikel edukasi).
4. Buka **Project Settings → API**, salin **Project URL** dan **anon public key** ke `.env.local`.

---

## Cara Membuat Akun Admin Pertama

Demi keamanan, setiap akun baru yang mendaftar melalui form registrasi otomatis diberi peran `orang_tua`. Untuk menjadikan akun pertama sebagai **Admin**:

1. Daftarkan akun melalui halaman `/login` (tab **Daftar Orang Tua**) atau buat user di **Authentication → Users** pada Supabase Dashboard.
2. Buka **SQL Editor** di Supabase Dashboard dan jalankan perintah berikut (ganti email sesuai akun Anda):
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'admin.posyandu@contoh.id';
   ```
3. Login kembali ke aplikasi. Admin selanjutnya dapat menaikkan peran kader melalui menu **Profil & Pengaturan → Kelola Pengguna & Kader Posyandu**.

---

## Cara Deployment ke Vercel

1. Push seluruh kode proyek ini ke repository GitHub / GitLab / Bitbucket.
2. Buka [Vercel Dashboard](https://vercel.com) → klik **Add New Project** → pilih repository `smart-posyandu`.
3. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klik **Deploy**. Vercel akan menjalankan `npm run build` dan mempublikasikan aplikasi secara otomatis dengan HTTPS.
5. Pada **Supabase Dashboard → Authentication → URL Configuration**, tambahkan domain Vercel Anda ke **Site URL** dan **Redirect URLs**.
