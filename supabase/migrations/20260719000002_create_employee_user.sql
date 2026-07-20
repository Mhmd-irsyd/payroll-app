-- ============================================================
-- SQL: Buat & Setup User Karyawan (Employee) di Supabase
-- Jalankan di: Supabase Dashboard → SQL Editor
-- ============================================================

-- ============================================================
-- LANGKAH 1: Buat user via Auth API (jalankan DULU dari 
--            Supabase Dashboard → Authentication → Users → Add User)
--            Email   : karyawan@payroll.com
--            Password: Karyawan123!
-- 
--            Setelah user dibuat, copy User ID-nya dari tabel Auth Users,
--            lalu ganti <USER_ID_DISINI> di bawah ini.
-- ============================================================

-- ============================================================
-- LANGKAH 2: Setup profil karyawan
-- Ganti <USER_ID_DISINI> dengan UUID dari auth user yang baru dibuat
-- ============================================================

-- Cek apakah trigger sudah otomatis membuat profil
-- SELECT * FROM public.profiles WHERE id = '4948bbc2-fc6c-4794-9c4e-3bcc6bae46b9';

-- Jika profil belum ada, insert manual:
INSERT INTO public.profiles (id, nip, full_name, role, department_id, position, base_salary, allowance)
VALUES (
    '4948bbc2-fc6c-4794-9c4e-3bcc6bae46b9',                  -- UUID user
    'NIP-2026-EMP-001',                 -- Nomor Induk Pegawai
    'Andi Firmansyah',                  -- Nama Lengkap Karyawan
    'employee',                         -- Role: employee (bukan admin)
    NULL,                               -- department_id (isi jika sudah ada)
    'Staf IT',                          -- Jabatan
    5000000.00,                         -- Gaji Pokok
    750000.00                           -- Tunjangan
)
ON CONFLICT (id) DO UPDATE SET         -- Jika sudah ada (dari trigger), update saja
    nip         = 'NIP-2026-EMP-001',
    full_name   = 'Andi Firmansyah',
    role        = 'employee',
    position    = 'Staf IT',
    base_salary = 5000000.00,
    allowance   = 750000.00;


-- ============================================================
-- BONUS: Isi departemen dulu jika belum ada
-- ============================================================
INSERT INTO public.departments (name) VALUES
    ('Information Technology'),
    ('Human Resources'),
    ('Finance & Accounting'),
    ('Marketing'),
    ('Operations')
ON CONFLICT (name) DO NOTHING;


-- ============================================================
-- BONUS: Hubungkan profil karyawan ke departemen IT
-- ============================================================
UPDATE public.profiles
SET department_id = (SELECT id FROM public.departments WHERE name = 'Information Technology')
WHERE id = '4948bbc2-fc6c-4794-9c4e-3bcc6bae46b9';



-- ============================================================
-- VERIFIKASI: Cek hasil akhir
-- ============================================================
SELECT 
    p.id,
    p.nip,
    p.full_name,
    p.role,
    p.position,
    p.base_salary,
    p.allowance,
    d.name AS department_name,
    u.email
FROM public.profiles p
LEFT JOIN public.departments d ON d.id = p.department_id
LEFT JOIN auth.users u ON u.id = p.id
ORDER BY p.role, p.full_name;
