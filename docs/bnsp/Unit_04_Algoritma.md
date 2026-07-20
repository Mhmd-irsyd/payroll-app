# UNIT KOMPETENSI 4: Mengimplementasikan Algoritma Pemrograman (J.620100.022.02)

### 1. Deskripsi Implementasi Algoritma
Algoritma utama pada aplikasi ini diletakkan di dalam modul perhitungan penggajian. Algoritma ini bertugas menghitung upah lembur, denda absensi, potongan wajib iuran BPJS Kesehatan dan BPJS Ketenagakerjaan (dengan aturan batas atas cap gaji), serta menghitung Pajak Penghasilan (PPh 21) menggunakan metode tarif progresif berlapis sesuai undang-undang pajak terbaru (UU HPP).

---

### 2. Bukti Kode Program (Algoritma Gaji & PPh 21)

```typescript
export function calculatePayroll(input: PayrollInput): PayrollResult {
  const { baseSalary, allowance, overtimeHours, absentDays, ptkpType = 'TK/0' } = input;

  // 1. Algoritma Upah Lembur (Berdasarkan rasio jam kerja bulanan 1/173)
  const hourlyRate = baseSalary / 173;
  const overtimePay = Math.round(overtimeHours * 1.5 * hourlyRate * 100) / 100;

  // 2. Algoritma Potongan Mangkir Absensi (Asumsi 25 hari kerja sebulan)
  const absentDeduction = Math.round((baseSalary / 25) * absentDays * 100) / 100;

  // 3. Algoritma Potongan BPJS Karyawan
  const bpjsKesBase = Math.min(baseSalary, 12000000); // Plafon maks gaji BPJS Kesehatan Rp 12 Juta
  const bpjsKes = bpjsKesBase * 0.01; // Iuran Pekerja 1%
  const bpjsTkBase = Math.min(baseSalary, 9077600); // Plafon maks gaji BPJS Ketenagakerjaan
  const bpjsTk = bpjsTkBase * 0.03; // Iuran JHT + JP sebesar 3%
  const bpjsDeduction = Math.round((bpjsKes + bpjsTk) * 100) / 100;

  // 4. Algoritma PPh 21 Tahunan Progresif (UU HPP)
  const monthlyGross = baseSalary + allowance + overtimePay - absentDeduction;
  const annualGross = monthlyGross * 12;

  // Nilai Pengurang Biaya Jabatan (5% dari bruto, maks Rp 6 Juta setahun)
  const annualBiayaJabatan = Math.min(annualGross * 0.05, 6000000);
  const annualBpjsDeductible = bpjsDeduction * 12;
  const annualPtkp = ptkpMap[ptkpType] || 54000000;

  // Penghasilan Kena Pajak (PKP)
  const taxableIncome = Math.max(0, annualGross - annualPtkp - annualBiayaJabatan - annualBpjsDeductible);

  // Perhitungan Tarif Progresif Berlapis (PKP)
  let remainingPkp = taxableIncome;
  let annualTax = 0;

  // Bracket 1 (Tarif 5% s/d 60 Juta)
  if (remainingPkp > 0) {
    const taxableAmount = Math.min(remainingPkp, 60000000);
    annualTax += taxableAmount * 0.05;
    remainingPkp -= taxableAmount;
  }
  // Bracket 2 (Tarif 15% dari 60 Juta s/d 250 Juta)
  if (remainingPkp > 0) {
    const taxableAmount = Math.min(remainingPkp, 190000000);
    annualTax += taxableAmount * 0.15;
    remainingPkp -= taxableAmount;
  }
  // (Seterusnya untuk bracket tarif 25%, 30%, dan 35%)
  
  const taxDeduction = Math.round((annualTax / 12) * 100) / 100;
  const netSalary = Math.max(0, Math.round((monthlyGross - bpjsDeduction - taxDeduction) * 100) / 100);

  return { baseSalary, allowance, overtimePay, absentDeduction, bpjsDeduction, taxDeduction, netSalary };
}
```

---

### 3. Penjelasan untuk Asesor
*   *Tanya:* "Bagaimana alur perhitungan pajak penghasilan (PPh 21) pada kode program ini?"
*   *Jawab:* "Gaji kotor bulanan disetahunkan terlebih dahulu (dikalikan 12), lalu dikurangi dengan faktor pengurang resmi yaitu **Biaya Jabatan** (sebesar 5%, maksimal Rp 6 Juta per tahun), **iuran BPJS karyawan setahun**, dan nilai batas **PTKP** sesuai kategori status pernikahan karyawan. Sisa selisihnya disebut Penghasilan Kena Pajak (PKP). PKP ini kemudian dimasukkan ke dalam algoritma tarif progresif berlapis (tarif 5% untuk 60 juta pertama, 15% untuk sisa berikutnya, dst.). Terakhir, hasil pajak setahun dibagi 12 untuk mendapatkan potongan PPh 21 per bulan."
