-- ============================================
-- FIX: RLS Infinite Recursion on profiles table
-- Jalankan script ini di Supabase SQL Editor
-- ============================================

-- Step 1: Hapus policy lama yang menyebabkan rekursi
drop policy if exists "Allow admins full access to profiles" on public.profiles;
drop policy if exists "Allow employees to view their own profile" on public.profiles;
drop policy if exists "Allow admins full access to attendances" on public.attendances;
drop policy if exists "Allow admins full access to payslips" on public.payslips;
drop policy if exists "Allow full access for admin users" on public.departments;

-- Step 2: Buat fungsi SECURITY DEFINER untuk membaca role
-- Fungsi ini bypass RLS sehingga tidak menyebabkan rekursi
create or replace function public.get_my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Step 3: Buat ulang policy profiles menggunakan fungsi (tidak rekursif)
create policy "Allow users to view their own profile" on public.profiles
    for select to authenticated using (auth.uid() = id);

create policy "Allow admins full access to profiles" on public.profiles
    for all to authenticated using (
        public.get_my_role() = 'admin'
    );

-- Step 4: Perbaiki policy departments
create policy "Allow full access for admin users" on public.departments
    for all to authenticated using (
        public.get_my_role() = 'admin'
    );

-- Step 5: Perbaiki policy attendances
create policy "Allow admins full access to attendances" on public.attendances
    for all to authenticated using (
        public.get_my_role() = 'admin'
    );

-- Step 6: Perbaiki policy payslips
create policy "Allow admins full access to payslips" on public.payslips
    for all to authenticated using (
        public.get_my_role() = 'admin'
    );

-- Verifikasi
select schemaname, tablename, policyname, cmd, qual
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
