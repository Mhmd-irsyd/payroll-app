# UNIT KOMPETENSI 1: Menganalisis Skalabilitas Perangkat Lunak (J.620100.002.01)

### 1. Deskripsi Analisis Skalabilitas
Aplikasi Sistem Penggajian (*Payroll App*) dirancang untuk mendukung skalabilitas horizontal dan vertikal:
1. **Arsitektur Hybrid (Next.js):** Memisahkan porsi Client Component (tampilan interaktif cepat) dan Server-side API Route (proses berat manipulasi database) sehingga membagi beban komputasi secara merata.
2. **REST API Endpoint:** Penambahan, pengeditan, dan penghapusan akun karyawan diproses di server melalui API terisolasi agar browser client tidak terbebani proses autentikasi Supabase Admin.
3. **Database Indexing:** Kolom relasional seperti `profile_id` pada tabel `payslips` dan `department_id` pada tabel `profiles` diberikan indeks (`INDEX`) agar query pencarian data karyawan tetap konstan cepat walaupun data tumbuh hingga puluhan ribu baris.

---

### 2. Bukti Kode Program (SQL Indexing untuk Skalabilitas)
Berikut skrip SQL yang digunakan untuk mempercepat query skala besar:

```sql
-- Membuat indeks pada tabel relasional untuk mempercepat query JOIN skala besar
CREATE INDEX IF NOT EXISTS idx_profiles_department ON public.profiles(department_id);
CREATE INDEX IF NOT EXISTS idx_payslips_profile ON public.payslips(profile_id);
CREATE INDEX IF NOT EXISTS idx_attendances_profile ON public.attendances(profile_id);
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Bagaimana program ini menangani data jika jumlah karyawan bertambah menjadi 10.000?"
*   *Jawab:* "Aplikasi ini membagi proses rendering di client dan operasi database di server menggunakan Next.js API Routes. Pada sisi database, kami menerapkan indexing pada kunci tamu (`foreign key`) di tabel `profiles`, `payslips`, dan `attendances`. Indexing ini memotong kompleksitas pencarian data dari $O(N)$ menjadi $O(\log N)$, sehingga query pencarian slip gaji tetap instan meskipun data bertambah sangat banyak."
