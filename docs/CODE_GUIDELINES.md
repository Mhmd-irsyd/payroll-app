# Panduan Kode & Kebijakan Code Review (Coding Guidelines)

Dokumen ini disusun untuk memenuhi kriteria kompetensi **Menerapkan Code Review** (J.620100.032.01) dan **Membuat Dokumen Kode Program** (J.620100.023.02) pada skema sertifikasi Analis Program.

---

## 1. Standar Penulisan Kode (Coding Standards)

Aplikasi ini menggunakan **TypeScript**, **Next.js (App Router)**, dan **TailwindCSS**. Standar kode yang diterapkan adalah sebagai berikut:

### 1.1 Penamaan Variabel & Fungsi (Naming Conventions)
- **CamelCase**: Gunakan camelCase untuk variabel, properti objek, nama fungsi, dan instance class.
  ```typescript
  const baseSalary = 5000000;
  function calculateNetSalary() {}
  ```
- **PascalCase**: Gunakan PascalCase untuk tipe (Types), antarmuka (Interfaces), Class, dan komponen React.
  ```typescript
  interface PayrollInput {}
  export default function DashboardLayout() {}
  ```
- **UPPER_SNAKE_CASE**: Gunakan huruf besar dengan garis bawah untuk konstanta global.
  ```typescript
  const DEFAULT_PTKP_LIMIT = 54000000;
  ```

### 1.2 Standar SQL & Akses Basis Data
- Semua tabel dan kolom di database PostgreSQL menggunakan format **snake_case**.
  ```sql
  select base_salary, tax_deduction from public.payslips;
  ```
- Hubungan database (Foreign Key) harus didefinisikan secara eksplisit dengan aksi penghapusan (e.g. `on delete cascade`).
- Gunakan index pada kolom yang sering digunakan untuk pencarian (seperti `profile_id` dan `date`) untuk menjaga skalabilitas aplikasi.

---

## 2. Struktur Kode & Modul
Proyek ini diorganisasikan agar modular dan mudah diuji (unit & integration testing):
- **`/app`**: Mengelola routing, tata letak UI (layout), dan halaman-halaman utama (pages).
- **`/components`**: Komponen UI yang reusable.
- **`/lib`**: Logika bisnis utama (misalnya `payrollCalculator.ts` dan client/server Supabase).
- **`/supabase`**: Skema database dan skrip migrasi SQL.

---

## 3. Checklist Code Review
Setiap Pull Request atau penulisan kode baru harus diperiksa berdasarkan checklist berikut sebelum digabungkan ke cabang utama:

### 3.1 Keamanan (Security)
- [ ] Apakah akses database menggunakan parameter/binding untuk mencegah SQL Injection? (Terpenuhi melalui Supabase JS Client/PostgreSQL driver).
- [ ] Apakah tabel database sudah menerapkan **Row Level Security (RLS)** dengan benar? (Setiap data sensitif seperti `payslips` dan `profiles` hanya boleh diakses oleh pemilik data atau Admin).
- [ ] Apakah kredensial API (`SUPABASE_ANON_KEY`, dll.) disimpan dengan aman di file `.env.local` dan dimasukkan ke `.gitignore`?

### 3.2 Kualitas & Performa (Quality & Performance)
- [ ] Apakah fungsi kalkulasi matematika presisi? (Gunakan pembulatan seperti `Math.round()` untuk menghindari floating-point issue).
- [ ] Apakah query database menggunakan indeks yang sesuai dan membatasi data yang ditarik (no `select *` pada tabel berukuran sangat besar)?
- [ ] Apakah kode program sudah terformat menggunakan Prettier dan bebas error lint (ESLint)?

### 3.3 Pengujian (Testing)
- [ ] Apakah fungsi logika baru sudah disertai dengan unit test di `/lib/__tests__`?
- [ ] Apakah unit test dijalankan dan semuanya berhasil (Passed)? (`npm run test` / `npx vitest run`).
