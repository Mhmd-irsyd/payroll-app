# UNIT KOMPETENSI 3: Menerapkan Akses Basis Data (J.620100.021.02)

### 1. Deskripsi Akses Basis Data
Sistem ini menggunakan pustaka `@supabase/supabase-js` sebagai perantara (*database driver*) untuk menghubungkan backend Next.js dengan server PostgreSQL Supabase secara aman. Akses dilakukan dengan 2 metode client:
1. **Browser Client:** Digunakan untuk query data umum dengan validasi JWT token session user saat login.
2. **Server-Side Admin Client:** Menggunakan `SUPABASE_SERVICE_ROLE_KEY` di server untuk melakukan tugas-tugas administratif sensitif (seperti pendaftaran akun autentikasi karyawan baru) yang mem-bypass aturan keamanan RLS standar.

---

### 2. Bukti Kode Program (Inisialisasi & Pembacaan Data Profil)

**File: `src/lib/supabase/client.ts`**
```typescript
import { createBrowserClient } from '@supabase/ssr';

// Membuat client koneksi database untuk digunakan di sisi browser
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

**File Query Data (Diambil dari `AuthContext.tsx`):**
```typescript
// Fungsi untuk memuat profil pengguna dari database berdasarkan User ID dari session login
async function loadProfile(supabase: ReturnType<typeof createClient>, userId: string, email: string) {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('[Auth] Profile fetch error:', error.message);
    return null;
  }
  return profile;
}
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Bagaimana program Anda terhubung dengan database?"
*   *Jawab:* "Kami menghubungkan program dengan database cloud Supabase menggunakan library `@supabase/supabase-js`. Koneksi diinisialisasi melalui file `client.ts` dengan memanfaatkan variabel lingkungan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Aplikasi kemudian menggunakan metode builder query (seperti `.from().select().eq().single()`) untuk mengambil data profil karyawan secara real-time dari database PostgreSQL."
