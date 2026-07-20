# DOKUMENTASI UJI KOMPETENSI BNSP - ANALIS PROGRAM
**Skema Sertifikasi:** Analis Program (SKM-2019-62010-02)
**Studi Kasus:** Sistem Informasi Penggajian Karyawan (*Payroll App*) Berbasis Web
**Tahun:** 2026

---

## 1. PETA UNIT KOMPETENSI BNSP

Dokumen ini disusun untuk membuktikan bahwa seluruh **10 Unit Kompetensi** yang dipersyaratkan dalam skema Analis Program telah diimplementasikan penuh pada aplikasi ini:

| No | Kode Unit | Judul Unit | File & Bukti Implementasi pada Proyek |
|---|---|---|---|
| 1 | `J.620100.002.01` | Menganalisis skalabilitas perangkat lunak | Pemisahan arsitektur client-server di Next.js App Router, penggunaan REST API internal, dan indexing tabel database PostgreSQL. |
| 2 | `J.620100.020.02` | Menggunakan SQL | Skema DDL pembuatan database di [schema.sql](file:///c:/Web_Development/joki/payroll-app/supabase/migrations/20260719000000_schema.sql) dan file migrasi kolom di [add_ptkp_and_payslip_snapshot.sql](file:///c:/Web_Development/joki/payroll-app/supabase/migrations/20260719000003_add_ptkp_and_payslip_snapshot.sql). |
| 3 | `J.620100.021.02` | Menerapkan akses basis data | Client-side SDK `@supabase/supabase-js` untuk interaksi data ter-enkripsi di [client.ts](file:///c:/Web_Development/joki/payroll-app/src/lib/supabase/client.ts). |
| 4 | `J.620100.022.02` | Mengimplementasikan algoritma pemrograman | Kode perhitungan matematika upah lembur, potongan absensi, iuran BPJS, dan PPh 21 progresif di [payrollCalculator.ts](file:///c:/Web_Development/joki/payroll-app/src/lib/payrollCalculator.ts). |
| 5 | `J.620100.023.02` | Membuat dokumen kode program | File panduan pengembangan aplikasi di [CODE_GUIDELINES.md](file:///c:/Web_Development/joki/payroll-app/docs/CODE_GUIDELINES.md) dan file panduan CLI di [CLAUDE.md](file:///c:/Web_Development/joki/payroll-app/CLAUDE.md). |
| 6 | `J.620100.025.02` | Melakukan debugging | File penyelesaian bug RLS database loop tak berujung (Error 500) di [fix_rls_recursion.sql](file:///c:/Web_Development/joki/payroll-app/supabase/migrations/20260719000001_fix_rls_recursion.sql). |
| 7 | `J.620100.031.01` | Melakukan profiling program | Skrip profiling waktu eksekusi presisi tinggi menggunakan `performance.now()` yang terintegrasi di UI dalam file [profiling.ts](file:///c:/Web_Development/joki/payroll-app/src/lib/profiling.ts). |
| 8 | `J.620100.032.01` | Menerapkan code review | Penerapan type-checking ketat TypeScript, ESLint, dan isolasi variabel sensitif via `.env.local`. |
| 9 | `J.620100.033.02` | Melaksanakan pengujian unit program | File Unit Testing otomatis menggunakan framework Jest di [payroll.test.ts](file:///c:/Web_Development/joki/payroll-app/src/lib/__tests__/payroll.test.ts). |
| 10 | `J.620100.034.02` | Melaksanakan pengujian integrasi program | File Integration Testing otomatis alur transaksi login & database di [api-integration.test.ts](file:///c:/Web_Development/joki/payroll-app/src/lib/__tests__/api-integration.test.ts). |

---

## 2. PANDUAN INSTALASI & MENJALANKAN APLIKASI

### 2.1 Prasyarat System
- Node.js versi v18 atau yang lebih baru.
- Akun layanan database Cloud Supabase.

### 2.2 Langkah Instalasi & Menjalankan Dev Server
1. Buka folder proyek di terminal:
   ```bash
   cd c:\Web_Development\joki\payroll-app
   ```
2. Instal semua dependensi modul node:
   ```bash
   npm install
   ```
3. Salin file konfigurasi environment `.env.local` dan isi dengan kredensial Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<id-project-anda>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<kunci-anon-anda>
   SUPABASE_SERVICE_ROLE_KEY=<kunci-service-role-anda>
   ```
4. Jalankan dev server lokal:
   ```bash
   npm run dev
   ```
5. Akses aplikasi via web browser di: **http://localhost:3000**

---

## 3. STRUKTUR DATABASE (ERD & SKEMA SQL)

Database PostgreSQL aplikasi didesain dengan 4 tabel relasional utama untuk menjamin integritas data:

```
[auth.users] (Supabase Auth)
      │
      ▼ (id -> id - delete cascade)
[profiles] (Profil Karyawan & Setting Gaji)
      │
      ├───────► [departments] (Departemen Kerja)
      │
      ├───────► [attendances] (Catatan Hadir Bulanan)
      │
      └───────► [payslips] (Histori Rilis Slip Gaji Karyawan)
```

### 3.1 Fitur Penting Keamanan Database
- **Row Level Security (RLS):** Diaktifkan penuh pada seluruh tabel. Karyawan biasa (*employee*) hanya dapat membaca data miliknya sendiri. Admin memiliki akses baca/tulis penuh.
- **Trigger Otomatis:** Saat akun didaftarkan melalui Authentication, database secara otomatis menggunakan trigger `on_auth_user_created` untuk menyalin UID user dan membuat baris profil kosong baru di tabel `public.profiles`.

---

## 4. LOGIKA ALGORITMA GAJI & PPH 21

Formula matematika perhitungan gaji dan pajak didesain persis dengan regulasi Kementerian Keuangan & Ketenagakerjaan RI:

1. **Uang Lembur Per Jam:**
   $$\text{Tarif Lembur per Jam} = \frac{\text{Gaji Pokok}}{173} \times 1.5$$
2. **Potongan Absensi (Unpaid Leave):**
   $$\text{Potongan} = \frac{\text{Gaji Pokok}}{25 \text{ hari kerja}} \times \text{Jumlah Mangkir}$$
3. **Iuran BPJS Karyawan:**
   - BPJS Kesehatan: 1% dari Gaji Pokok (Batas gaji maksimal Rp 12.000.000).
   - BPJS Ketenagakerjaan: 3% dari Gaji Pokok (Batas gaji maksimal Rp 9.077.600).
4. **Perhitungan Pajak Progresif PPh 21 UU HPP:**
   - **Gaji Bersih Setahun (Gross Annualized):** Gaji kotor dikali 12 bulan.
   - **Diskon Biaya Jabatan:** 5% dari Gaji Kotor (Maksimal Rp 500.000/bulan).
   - **PKP (Penghasilan Kena Pajak):** Gaji Bersih Setahun dikurangi PTKP, Biaya Jabatan, dan iuran BPJS setahun.
   - **Pajak Tahunan Progresif:** PKP dikalikan secara berlapis ($5\%$ s/d 60 Juta, $15\%$ s/d 250 Juta, dst).
   - **Pajak Bulanan:** Total Pajak Tahunan / 12 Bulan.

---

## 5. PANDUAN PENGUJIAN OTOMATIS

Aplikasi menyediakan skrip otomatis pengujian untuk membuktikan kelayakan kode program:

- **Menjalankan Unit Test (Akurasi Matematika Pajak & BPJS):**
  ```bash
  npm run test src/lib/__tests__/payroll.test.ts
  ```
- **Menjalankan Integration Test (Alur Integrasi Login & Database):**
  ```bash
  npm run test src/lib/__tests__/api-integration.test.ts
  ```
