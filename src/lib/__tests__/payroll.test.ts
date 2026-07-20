import { describe, it, expect } from 'vitest';
import { calculatePayroll } from '../payrollCalculator';

describe('Payroll Calculator Algorithm Tests', () => {
  it('calculates payroll correctly with base salary and allowance, no overtime/absences', () => {
    const result = calculatePayroll({
      baseSalary: 5000000,
      allowance: 500000,
      overtimeHours: 0,
      absentDays: 0,
      ptkpType: 'TK/0',
    });

    expect(result.baseSalary).toBe(5000000);
    expect(result.allowance).toBe(500000);
    expect(result.overtimePay).toBe(0);
    expect(result.absentDeduction).toBe(0);
    
    // BPJS Kes (1% of 5m = 50k) + BPJS TK (3% of 5m = 150k) = 200k
    expect(result.bpjsDeduction).toBe(200000);

    // Monthly Gross = 5,000,000 + 500,000 = 5,500,000
    // Annual Gross = 66,000,000
    // Biaya Jabatan = 5% of 66,000,000 = 3,300,000
    // BPJS Deductions (annual) = 200,000 * 12 = 2,400,000
    // PTKP TK/0 = 54,000,000
    // Taxable Income (PKP) = 66,000,000 - 54,000,000 - 3,300,000 - 2,400,000 = 6,300,000
    // Annual Tax (5% of 6,300,000) = 315,000
    // Monthly Tax (315,000 / 12) = 26,250
    expect(result.taxableIncome).toBe(6300000);
    expect(result.annualTax).toBe(315000);
    expect(result.taxDeduction).toBe(26250);

    // Net Salary = Monthly Gross (5,500,000) - BPJS (200,000) - Tax (26,250) = 5,273,750
    expect(result.netSalary).toBe(5273750);
  });

  it('calculates payroll correctly with overtime hours', () => {
    const result = calculatePayroll({
      baseSalary: 5190000, // Multiples of 173 (5190000 / 173 = 30000 hourly rate)
      allowance: 800000,
      overtimeHours: 10,
      absentDays: 0,
      ptkpType: 'TK/0',
    });

    // Overtime pay = 10 hours * 1.5 * (5,190,000 / 173) = 10 * 1.5 * 30,000 = 450,000
    expect(result.overtimePay).toBe(450000);
  });

  it('calculates payroll correctly with absent deductions', () => {
    const result = calculatePayroll({
      baseSalary: 5000000,
      allowance: 500000,
      overtimeHours: 0,
      absentDays: 2, // 2 days absent
      ptkpType: 'TK/0',
    });

    // Absent deduction = (5,000,000 / 25) * 2 = 400,000
    expect(result.absentDeduction).toBe(400000);
  });

  it('calculates zero taxable income (PKP) if gross falls below PTKP + deductions', () => {
    const result = calculatePayroll({
      baseSalary: 4000000,
      allowance: 200000,
      overtimeHours: 0,
      absentDays: 0,
      ptkpType: 'TK/0',
    });

    // Gross = 4,200,000 -> Annual Gross = 50,400,000
    // PTKP TK/0 = 54,000,000 (which is already higher than annual gross)
    // Thus PKP should be 0, and Tax should be 0.
    expect(result.taxableIncome).toBe(0);
    expect(result.taxDeduction).toBe(0);
    expect(result.annualTax).toBe(0);
  });
});
