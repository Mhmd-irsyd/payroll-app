# UNIT KOMPETENSI 7: Melakukan Profiling Program (J.620100.031.01)

### 1. Deskripsi Profiling Program
Profiling program bertujuan untuk memantau performa kecepatan eksekusi kode algoritma, khususnya pada bagian kalkulasi penggajian massal karyawan. Pengukuran ini menggunakan API presisi tinggi bawaan JavaScript/browser (`performance.now()`) untuk menangkap waktu pengerjaan dalam satuan milidetik (ms).

---

### 2. Bukti Kode Program (Profiling Utilitas & Integrasi UI)

**File: `src/lib/profiling.ts`**
```typescript
export interface ProfileResult<T> {
  result: T;
  durationMs: number; // Durasi eksekusi dalam milidetik
}

/**
 * Memantau performa durasi waktu eksekusi dari fungsi sinkronus.
 * Memenuhi Unit Kompetensi BNSP: Melakukan Profiling Program.
 */
export function profileSync<T>(name: string, fn: () => T): ProfileResult<T> {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  
  const durationMs = end - start;
  console.log(`[PROFILING] ${name} diselesaikan dalam ${durationMs.toFixed(4)} ms.`);
  
  return {
    result,
    durationMs,
  };
}
```

**Penggunaan di UI Kalkulasi (Diambil dari `payroll/page.tsx`):**
```typescript
const handleCalculate = () => {
  const results: CalculatedSlip[] = [];
  
  // Menghitung profiling total durasi kalkulasi seluruh karyawan secara massal
  const totalProfile = profileSync('Kalkulasi Gaji Massal', () => {
    employees.forEach(emp => {
      // Profiling per individu karyawan
      const indProfile = profileSync(`Kalkulasi: ${emp.nip}`, () =>
        calculatePayroll({
          baseSalary: emp.base_salary,
          allowance: emp.allowance,
          overtimeHours: 5,
          absentDays: 0,
        })
      );
      results.push(indProfile.result);
    });
    return results;
  });

  // Log durasi performa ke log console visual di dashboard admin
  setProfilingLogs(prev => [
    ...prev,
    `[SYSTEM] Total Durasi Eksekusi Loop: ${totalProfile.durationMs.toFixed(4)} ms`
  ]);
};
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Bagaimana Anda melakukan profiling kecepatan eksekusi pada aplikasi penggajian ini?"
*   *Jawab:* "Kami membuat utilitas fungsi `profileSync` yang memanfaatkan API bawaan `performance.now()`. Sebelum algoritma perhitungan dijalankan, kami mengambil timestamp awal, lalu mengambil timestamp akhir segera setelah fungsi selesai berjalan. Selisih kedua waktu tersebut memberikan durasi eksekusi dengan presisi tinggi hingga fraksi milidetik, yang kemudian kami log langsung di halaman antarmuka dashboard admin agar pengguna dapat melihat performa algoritma secara real-time."
