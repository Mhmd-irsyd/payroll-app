# UNIT KOMPETENSI 2: Menggunakan SQL (J.620100.020.02)

### 1. Deskripsi Penggunaan SQL
Database penggajian dibangun menggunakan skema relational PostgreSQL dengan aturan DDL (Data Definition Language) terstruktur. Seluruh struktur tabel, relasi, tipe data, serta trigger database ditulis langsung menggunakan instruksi SQL murni.

---

### 2. Bukti Kode SQL (Skema Database Utama)

```sql
-- 1. Membuat Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Membuat Tabel Departemen
CREATE TABLE public.departments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Membuat Tabel Profil Karyawan (Tersinkronisasi dengan Auth)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    nip TEXT UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'employee')) DEFAULT 'employee',
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    position TEXT,
    base_salary NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    allowance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    ptkp_type TEXT NOT NULL DEFAULT 'TK/0' CHECK (ptkp_type IN ('TK/0', 'K/0', 'K/1', 'K/2', 'K/3')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Membuat Tabel Slip Gaji
CREATE TABLE public.payslips (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT,
    nip TEXT,
    department_name TEXT,
    period_month INTEGER NOT NULL CHECK (period_month BETWEEN 1 AND 12),
    period_year INTEGER NOT NULL,
    base_salary NUMERIC(15, 2) NOT NULL,
    allowance NUMERIC(15, 2) NOT NULL,
    overtime_pay NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    deductions NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    tax_deduction NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    bpjs_deduction NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    net_salary NUMERIC(15, 2) NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('draft', 'paid')) DEFAULT 'draft',
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Bagaimana struktur relasi tabel database pada sistem ini?"
*   *Jawab:* "Database kami menggunakan 3 tabel utama di skema `public`: `departments`, `profiles`, dan `payslips`. Tabel `profiles` memiliki relasi `REFERENCES` ke tabel `auth.users` bawaan Supabase dengan opsi `ON DELETE CASCADE` (jika user didelete, profil otomatis terhapus). Relasi antara tabel `profiles` dan `departments` menggunakan kunci tamu `department_id`."
