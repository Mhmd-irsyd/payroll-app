# UNIT KOMPETENSI 6: Melakukan Debugging (J.620100.025.02)

### 1. Deskripsi Proses Debugging
Proses debugging dilakukan untuk mengisolasi, menganalisis, dan memperbaiki kesalahan sistem (*bugs*) yang muncul di lingkungan pengembangan maupun produksi.

*   **Studi Kasus Bug (RLS Infinite Recursion):**
    Saat login ke Supabase, sistem mengalami *infinite loading loop* dan mengembalikan status **HTTP Error 500 (Internal Server Error)** saat memuat data profil.
*   **Penyebab Masalah:**
    Melalui penelusuran konsol browser dan log server database, ditemukan rekursi tak terbatas pada policy RLS tabel `profiles`. Untuk mengecek apakah pengguna berhak membaca profile, policy melakukan query `profiles` lagi untuk melihat status role admin-nya.
*   **Tindakan Perbaikan:**
    Membuat fungsi PostgreSQL dengan parameter `security definer` untuk melakukan pengecekan role langsung ke database dengan hak akses sistem (mem-bypass RLS), lalu memperbarui semua policy database untuk memanggil fungsi tersebut.

---

### 2. Bukti Kode SQL Perbaikan Bug (Debugging Database)
Berikut potongan SQL perbaikan yang berhasil menghentikan rekursi (Error 500) di database:

```sql
-- 1. Hapus policy lama yang menyebabkan rekursi tak terbatas
DROP POLICY IF EXISTS "Allow admins full access to profiles" ON public.profiles;

-- 2. Buat fungsi SECURITY DEFINER untuk mengecek role tanpa memicu RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- 3. Terapkan policy baru menggunakan fungsi get_my_role()
CREATE POLICY "Allow admins full access to profiles" ON public.profiles
    FOR ALL TO authenticated USING (
        public.get_my_role() = 'admin'
    );
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Dapatkah Anda menceritakan pengalaman melakukan debugging selama pengembangan aplikasi ini?"
*   *Jawab:* "Tentu. Selama integrasi database Supabase, kami menemui masalah *infinite loop* (Error 500) pada pemanggilan tabel `profiles`. Kami menganalisisnya menggunakan tab Network dan Console pada Developer Tools di browser, lalu mengidentifikasi bahwa penyebabnya adalah rekursi kebijakan RLS di database. Solusinya, kami menulis ulang kebijakan keamanan database dengan menerapkan fungsi pembungkus `SECURITY DEFINER` di sisi PostgreSQL Supabase untuk mem-bypass RLS selama otorisasi role, sehingga bug berhasil diperbaiki."
