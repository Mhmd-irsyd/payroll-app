# UNIT KOMPETENSI 8: Menerapkan Code Review (J.620100.032.01)

### 1. Deskripsi Penerapan Code Review
Menerapkan Code Review bertujuan untuk mendeteksi potensi kesalahan penulisan kode, mencegah kebocoran data keamanan, menjaga keseragaman format penulisan, dan memastikan standar performa dipenuhi sebelum kode di-merge ke repositori utama.

---

### 2. Parameter checklist dalam proses Code Review Proyek:
1. **TypeScript Type Safety:** Memastikan tidak ada penggunaan tipe data longgar `any` yang dapat memicu celah bug runtime. Semua parameter fungsi wajib memiliki antarmuka (*interface*) tipe data yang dideklarasikan secara tertulis.
2. **Keamanan Variabel Lingkungan (Environment Variables):** Kunci akses server database Supabase (`SUPABASE_SERVICE_ROLE_KEY`) tidak boleh diekspos ke client-side browser, melainkan hanya diakses di sisi server aman (`process.env`).
3. **Penanganan Error (Exception Handling):** Seluruh query database eksternal wajib dibungkus dalam blok `try-catch` sehingga jika terjadi kegagalan jaringan, server tidak mengalami *crash* dan sistem dapat memberikan pesan kesalahan yang bersahabat kepada pengguna.

---

### 3. Contoh Bukti Penerapan Code Review di File Otoritas
Berikut potongan kode program di [AuthContext.tsx](file:///c:/Web_Development/joki/payroll-app/src/lib/context/AuthContext.tsx) yang telah melalui proses review tipe data aman:

```typescript
// Menggunakan interface type safety ketat untuk menghindari data kosong
export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'employee'; // Membatasi opsi role hanya bertipe admin atau employee
  nip: string;
  base_salary: number;
  allowance: number;
  position: string;
}

// Membungkus pembacaan database di dalam blok pengaman try-catch
async function initAuth() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const profile = await loadProfile(supabase, session.user.id, session.user.email || '');
      setUser(profile);
    }
  } catch (err) {
    console.error('[Auth] Session init failed:', err); // Error dicatat, tidak membuat crash
  } finally {
    setLoading(false);
  }
}
```

---

### 4. Penjelasan untuk Asesor
*   *Tanya:* "Apa kriteria utama yang Anda gunakan saat meninjau kode program (*code review*)?"
*   *Jawab:* "Kriteria utama kami adalah kepatuhan terhadap tipe data statis (*strict typing*) TypeScript untuk menghindari error tidak terduga, pembungkusan fungsi eksternal dengan `try-catch`, serta pemisahan data sensitif. Sebagai contoh, kunci akses database rahasia disembunyikan di dalam file `.env.local` agar tidak bocor ke browser pengguna."
