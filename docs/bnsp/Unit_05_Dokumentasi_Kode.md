# UNIT KOMPETENSI 5: Membuat Dokumen Kode Program (J.620100.023.02)

### 1. Deskripsi Dokumentasi Kode Program
Dokumentasi kode program ditulis secara menyeluruh untuk memastikan proyek mudah dipahami, dirawat, dan dikembangkan oleh tim developer lain (*maintainability*). Dokumentasi ini mencakup:
1. **Panduan Penulisan Kode (Coding Guidelines):** Standardisasi penamaan variabel menggunakan *camelCase*, penulisan komentar inline, serta dokumentasi struktur fungsi menggunakan standar JSDoc/TSDoc.
2. **File Petunjuk Developer:** Menyediakan petunjuk khusus untuk mendeskripsikan tujuan proyek, setup server lokal, skema struktur data, serta instruksi menjalankan tools developer.

---

### 2. Bukti Dokumentasi Kode Program (JSDoc)
Berikut adalah contoh penerapan dokumentasi standar JSDoc langsung di dalam file kode program [payrollCalculator.ts](file:///c:/Web_Development/joki/payroll-app/src/lib/payrollCalculator.ts):

```typescript
/**
 * Menghitung detail penggajian karyawan Indonesia (termasuk potongan BPJS dan PPh 21 progresif).
 * 
 * @param input Objek PayrollInput berisi gaji pokok, tunjangan, lembur, absensi, dan tipe PTKP
 * @returns Objek PayrollResult berisi rincian matematika potongan dan gaji bersih (Take Home Pay)
 * 
 * @example
 * const hasil = calculatePayroll({
 *   baseSalary: 5000000,
 *   allowance: 500000,
 *   overtimeHours: 10,
 *   absentDays: 0,
 *   ptkpType: 'TK/0'
 * });
 */
export function calculatePayroll(input: PayrollInput): PayrollResult {
  // kode fungsi...
}
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Mengapa dokumentasi kode program penting dan di mana Anda menyiapkannya?"
*   *Jawab:* "Dokumentasi kode penting untuk menjaga keterbacaan kode (*code readability*) dan memudahkan pemeliharaan jangka panjang. Kami mengimplementasikannya dalam bentuk dokumentasi **JSDoc/TSDoc** langsung di atas fungsi-fungsi krusial untuk menjelaskan tipe parameter input dan nilai balikan (*return value*). Selain itu, kami menyusun file panduan khusus di [docs/CODE_GUIDELINES.md](file:///c:/Web_Development/joki/payroll-app/docs/CODE_GUIDELINES.md) untuk mendefinisikan standar penulisan kode proyek."
