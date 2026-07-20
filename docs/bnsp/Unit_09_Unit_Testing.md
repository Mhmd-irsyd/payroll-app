# UNIT KOMPETENSI 9: Melaksanakan Pengujian Unit Program (J.620100.033.02)

### 1. Deskripsi Pengujian Unit Program
Pengujian Unit (*Unit Testing*) adalah proses pengujian otomatis pada bagian unit terkecil dari program (dalam hal ini, fungsi matematika perhitungan penggajian) untuk memastikan akurasi output berdasarkan parameter input yang dikirimkan. Pengujian ini menggunakan framework pengujian standar **Jest**.

---

### 2. Bukti Kode Program Unit Testing
Berikut adalah skrip unit testing lengkap yang dijalankan untuk menguji akurasi nominal BPJS dan potongan pajak progresif PPh 21:

**File: `src/lib/__tests__/payroll.test.ts`**
```typescript
import { calculatePayroll } from '../payrollCalculator';

describe('Pengujian Algoritma Penggajian & PPh 21', () => {
  
  test('Kasus Karyawan Bergaji Rendah - Bebas Pajak (Nihil PPh 21)', () => {
    const input = {
      baseSalary: 4000000,
      allowance: 500000,
      overtimeHours: 0,
      absentDays: 0,
      ptkpType: 'TK/0' as const, // Lajang, batas bebas pajak setahun Rp 54 Juta
    };

    const hasil = calculatePayroll(input);

    // Verifikasi: BPJS 4% dari Gaji Pokok (4.000.000) = 160.000
    expect(hasil.bpjsDeduction).toBe(160000);
    // Verifikasi: Gaji kotor setahun (4.5 jt * 12 = 54 jt) pas dengan batas PTKP, pajak harus Rp 0 (Nihil)
    expect(hasil.taxDeduction).toBe(0);
    // Verifikasi: Gaji bersih = 4.500.000 - 160.000 (BPJS) - 0 (Pajak) = 4.340.000
    expect(hasil.netSalary).toBe(4340000);
  });

  test('Kasus Karyawan Bergaji Tinggi - Kena Tarif PPh 21 Progresif', () => {
    const input = {
      baseSalary: 10000000, // Gaji pokok tinggi
      allowance: 1500000,
      overtimeHours: 10,
      absentDays: 2, // Mangkir 2 hari
      ptkpType: 'TK/0' as const,
    };

    const hasil = calculatePayroll(input);

    // Verifikasi: Gaji kotor setahun di atas batas PTKP, PPh 21 bulanan tidak boleh Rp 0
    expect(hasil.taxDeduction).toBeGreaterThan(0);
    // Verifikasi: Potongan absensi harus terhitung positif (10 jt / 25 * 2 = 800.000)
    expect(hasil.absentDeduction).toBe(800000);
  });
});
```

---

### 3. Cara Menjalankan Pengujian di Terminal
Jalankan perintah ini di dalam command line root proyek Anda untuk mengeksekusi test suite:
```bash
npm run test src/lib/__tests__/payroll.test.ts
```

---

### 4. Penjelasan untuk Asesor
*   *Tanya:* "Bagaimana Anda membuktikan bahwa rumus matematika penggajian Anda benar dan tidak memiliki kesalahan logika?"
*   *Jawab:* "Kami melaksanakan pengujian otomatis menggunakan framework **Jest**. Kami menyusun skenario kasus batas (*edge cases*), seperti karyawan bergaji di bawah batas PTKP yang seharusnya menghasilkan nominal pajak Rp 0 (Nihil), serta karyawan bergaji tinggi yang dipotong absensi. Saat pengujian dijalankan lewat terminal dengan perintah `npm run test`, Jest mengevaluasi fungsi dan mengembalikan status *pass* yang membuktikan keakuratan logika matematika program kami."
