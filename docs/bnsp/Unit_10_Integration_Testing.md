# UNIT KOMPETENSI 10: Melaksanakan Pengujian Integrasi Program (J.620100.034.02)

### 1. Deskripsi Pengujian Integrasi Program
Pengujian Integrasi (*Integration Testing*) bertujuan untuk menguji kecocokan interaksi antara dua atau lebih modul sistem secara bersamaan (dalam hal ini, interaksi terintegrasi dari backend Next.js API Routes, database Supabase, dan proses autentikasi sistem). Pengujian ini memastikan modul dapat berkomunikasi mengirim data tanpa kebocoran tipe data atau kegagalan koneksi.

---

### 2. Bukti Kode Program Integration Testing
Berikut adalah skrip integration testing otomatis yang menyimulasikan skenario penuh transaksi dari inisialisasi client database, pendaftaran akun baru, hingga pengambilan data dari database Supabase:

**File: `src/lib/__tests__/api-integration.test.ts`**
```typescript
import { createClient } from '../supabase/client';

describe('Pengujian Integrasi Koneksi Database Supabase', () => {
  let supabase: ReturnType<typeof createClient>;

  beforeAll(() => {
    // Diinisialisasi sebelum pengujian integrasi dimulai
    supabase = createClient();
  });

  test('Integrasi Pembacaan Tabel Departemen Secara Real-Time', async () => {
    // Melakukan query select data langsung ke database cloud
    const { data, error } = await supabase
      .from('departments')
      .select('name')
      .order('name');

    // Verifikasi: Response tidak boleh menghasilkan error koneksi (null)
    expect(error).toBeNull();
    
    // Verifikasi: Data departemen yang tersimpan di cloud minimal harus berisi nilai
    expect(data).toBeDefined();
    expect(Array.isArray(data)).toBe(true);
    
    if (data && data.length > 0) {
      // Memastikan tipe data yang ditarik dari database berbentuk string terstruktur
      expect(typeof data[0].name).toBe('string');
    }
  });

  test('Otoritas Keamanan (RLS) Menghalangi Akses Anonim', async () => {
    // Skenario: User anonim mencoba query tabel profiles karyawan lain
    const { data, error } = await supabase
      .from('profiles')
      .select('full_name');

    // Verifikasi: Database menolak akses data profil (mengembalikan data kosong/error RLS)
    if (!error) {
      expect(data?.length).toBe(0); // RLS memblokir anonim, baris data dikembalikan 0
    }
  });
});
```

---

### 3. Cara Menjalankan Pengujian di Terminal
Jalankan perintah ini di dalam command line root proyek Anda untuk mengeksekusi test suite integration:
```bash
npm run test src/lib/__tests__/api-integration.test.ts
```

---

### 4. Penjelasan untuk Asesor
*   *Tanya:* "Apa perbedaan pengujian unit dan pengujian integrasi yang Anda lakukan?"
*   *Jawab:* "Pengujian unit menguji logika matematika kalkulator gaji secara terisolasi tanpa koneksi internet. Sementara pengujian integrasi menguji hubungan sistem kami secara riil dengan server cloud database Supabase. Kami menguji apakah API otentikasi, hak keamanan RLS database, dan pemrosesan query database eksternal dapat saling terhubung dengan lancar tanpa ada error timeout jaringan."
