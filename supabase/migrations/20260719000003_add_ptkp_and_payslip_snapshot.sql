-- ============================================================
-- Migration: Tambah kolom ptkp_type ke profiles
--            dan kolom snapshot ke payslips
-- Jalankan di: Supabase Dashboard → SQL Editor
-- ============================================================

-- Tambah ptkp_type ke profiles (untuk perhitungan PPh 21)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS ptkp_type text NOT NULL DEFAULT 'TK/0' 
CHECK (ptkp_type IN ('TK/0', 'K/0', 'K/1', 'K/2', 'K/3'));

-- Tambah kolom snapshot ke payslips (data historis agar tidak berubah meski profil diedit)
ALTER TABLE public.payslips
ADD COLUMN IF NOT EXISTS full_name text,
ADD COLUMN IF NOT EXISTS nip text,
ADD COLUMN IF NOT EXISTS department_name text;

-- Verifikasi
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_schema = 'public' AND table_name IN ('profiles', 'payslips')
ORDER BY table_name, ordinal_position;
