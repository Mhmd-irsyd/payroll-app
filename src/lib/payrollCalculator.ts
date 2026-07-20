export interface PayrollInput {
  baseSalary: number;
  allowance: number;
  overtimeHours: number;
  absentDays: number;
  ptkpType?: 'TK/0' | 'K/0' | 'K/1' | 'K/2' | 'K/3'; // Standard PTKP in Indonesia
}

export interface PayrollResult {
  baseSalary: number;
  allowance: number;
  overtimePay: number;
  absentDeduction: number;
  bpjsDeduction: number;
  taxableIncome: number; // PKP (Penghasilan Kena Pajak)
  annualTax: number;
  taxDeduction: number; // PPh 21 monthly
  netSalary: number;
}

/**
 * Calculates Indonesian Payroll details (including BPJS and PPh 21 progressive tax)
 * 
 * @param input PayrollInput values
 * @returns PayrollResult object with itemized calculations
 */
export function calculatePayroll(input: PayrollInput): PayrollResult {
  const {
    baseSalary,
    allowance,
    overtimeHours,
    absentDays,
    ptkpType = 'TK/0',
  } = input;

  // 1. Calculate Overtime Pay
  // Formula: (Base Salary / 173) * 1.5 * overtime_hours
  const hourlyRate = baseSalary / 173;
  const overtimePay = Math.round(overtimeHours * 1.5 * hourlyRate * 100) / 100;

  // 2. Calculate Absent Deduction (unpaid leaves)
  // Assuming 25 working days per month
  const absentDeduction = Math.round((baseSalary / 25) * absentDays * 100) / 100;

  // 3. BPJS Deductions (Employee share)
  // BPJS Kesehatan: 1% of salary, capped at salary max 12,000,000 IDR
  const bpjsKesBase = Math.min(baseSalary, 12000000);
  const bpjsKes = bpjsKesBase * 0.01;

  // BPJS Ketenagakerjaan (JHT + JP): 2% + 1% = 3%, capped at salary max 9,077,600 IDR
  const bpjsTkBase = Math.min(baseSalary, 9077600);
  const bpjsTk = bpjsTkBase * 0.03;

  const bpjsDeduction = Math.round((bpjsKes + bpjsTk) * 100) / 100;

  // 4. Monthly Gross Income
  const monthlyGross = baseSalary + allowance + overtimePay - absentDeduction;

  // 5. Annualized Calculation for PPh 21 (Indonesian income tax)
  const annualGross = monthlyGross * 12;

  // PTKP (Penghasilan Tidak Kena Pajak) standard rules
  const ptkpMap: Record<string, number> = {
    'TK/0': 54000000, // Single, no dependents
    'K/0': 58500000,  // Married, no dependents
    'K/1': 63000000,  // Married, 1 dependent
    'K/2': 67500000,  // Married, 2 dependents
    'K/3': 72000000,  // Married, 3 dependents
  };
  const annualPtkp = ptkpMap[ptkpType] || 54000000;

  // Biaya Jabatan (Occupational Cost): 5% of gross, capped at 500k/month (6m/year)
  const annualBiayaJabatan = Math.min(annualGross * 0.05, 6000000);

  // Annual BPJS Deduction (deductible for tax calculations)
  const annualBpjsDeductible = bpjsDeduction * 12;

  // Taxable Income (PKP - Penghasilan Kena Pajak)
  const taxableIncome = Math.max(0, annualGross - annualPtkp - annualBiayaJabatan - annualBpjsDeductible);

  // 6. Progressive PPh 21 Tax Calculation (Tarif Pasal 17 UU HPP)
  let remainingPkp = taxableIncome;
  let annualTax = 0;

  // Bracket 1: 5% for up to 60,000,000 IDR
  if (remainingPkp > 0) {
    const bracketLimit = 60000000;
    const taxableAmount = Math.min(remainingPkp, bracketLimit);
    annualTax += taxableAmount * 0.05;
    remainingPkp -= taxableAmount;
  }

  // Bracket 2: 15% for 60,000,000 to 250,000,000 IDR
  if (remainingPkp > 0) {
    const bracketLimit = 190000000; // 250m - 60m
    const taxableAmount = Math.min(remainingPkp, bracketLimit);
    annualTax += taxableAmount * 0.15;
    remainingPkp -= taxableAmount;
  }

  // Bracket 3: 25% for 250,000,000 to 500,000,000 IDR
  if (remainingPkp > 0) {
    const bracketLimit = 250000000; // 500m - 250m
    const taxableAmount = Math.min(remainingPkp, bracketLimit);
    annualTax += taxableAmount * 0.25;
    remainingPkp -= taxableAmount;
  }

  // Bracket 4: 30% for 500,000,000 to 5,000,000,000 IDR
  if (remainingPkp > 0) {
    const bracketLimit = 4500000000; // 5b - 500m
    const taxableAmount = Math.min(remainingPkp, bracketLimit);
    annualTax += taxableAmount * 0.30;
    remainingPkp -= taxableAmount;
  }

  // Bracket 5: 35% for above 5,000,000,000 IDR
  if (remainingPkp > 0) {
    annualTax += remainingPkp * 0.35;
  }

  // Monthly Tax Deduction
  const taxDeduction = Math.round((annualTax / 12) * 100) / 100;

  // 8. Net Salary
  const netSalary = Math.max(0, Math.round((monthlyGross - bpjsDeduction - taxDeduction) * 100) / 100);

  return {
    baseSalary,
    allowance,
    overtimePay,
    absentDeduction,
    bpjsDeduction,
    taxableIncome: Math.round(taxableIncome * 100) / 100,
    annualTax: Math.round(annualTax * 100) / 100,
    taxDeduction,
    netSalary,
  };
}
