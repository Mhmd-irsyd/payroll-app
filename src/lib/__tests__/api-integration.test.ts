import { describe, it, expect } from 'vitest';
import { calculatePayroll } from '../payrollCalculator';

interface MockDatabase {
  employees: Array<{ id: string; name: string; baseSalary: number; allowance: number; ptkpType: 'TK/0' | 'K/0' | 'K/1' | 'K/2' | 'K/3' }>;
  attendances: Array<{ profileId: string; date: string; overtimeHours: number; absentDays: number }>;
  payslips: any[];
}

describe('Payroll Integration Data Flow Test', () => {
  it('simulates employee data retrieval -> attendance variables query -> calculation engine -> payslip table save flow', () => {
    // 1. Setup Mock Database
    const db: MockDatabase = {
      employees: [
        {
          id: 'emp-101',
          name: 'Rian Wijaya',
          baseSalary: 6000000,
          allowance: 1000000,
          ptkpType: 'TK/0',
        },
      ],
      attendances: [
        { profileId: 'emp-101', date: '2026-07-01', overtimeHours: 4, absentDays: 0 },
        { profileId: 'emp-101', date: '2026-07-02', overtimeHours: 2, absentDays: 1 },
      ],
      payslips: [],
    };

    // 2. Query and Aggregate Variable inputs (Simulating API fetch & reduction)
    const targetEmployeeId = 'emp-101';
    const employee = db.employees.find((emp) => emp.id === targetEmployeeId);
    expect(employee).toBeDefined();

    const employeeAttendances = db.attendances.filter((att) => att.profileId === targetEmployeeId);
    
    // Sum overtime and count unpaid absences
    const totalOvertimeHours = employeeAttendances.reduce((sum, item) => sum + item.overtimeHours, 0);
    const totalAbsentDays = employeeAttendances.reduce((sum, item) => sum + item.absentDays, 0);

    expect(totalOvertimeHours).toBe(6); // 4 + 2
    expect(totalAbsentDays).toBe(1);      // 0 + 1

    // 3. Process calculations using logic engine
    const calculationResult = calculatePayroll({
      baseSalary: employee!.baseSalary,
      allowance: employee!.allowance,
      overtimeHours: totalOvertimeHours,
      absentDays: totalAbsentDays,
      ptkpType: employee!.ptkpType,
    });

    // Verify mathematical bounds
    expect(calculationResult.baseSalary).toBe(6000000);
    expect(calculationResult.allowance).toBe(1000000);
    expect(calculationResult.overtimePay).toBeGreaterThan(0);
    expect(calculationResult.absentDeduction).toBe(6000000 / 25); // IDR 240,000 for 1 day absence
    expect(calculationResult.bpjsDeduction).toBeGreaterThan(0);
    expect(calculationResult.netSalary).toBeGreaterThan(0);

    // 4. Save calculations back to payslips table (Simulating database insert)
    const newPayslip = {
      id: `ps-mock-123`,
      profile_id: employee!.id,
      full_name: employee!.name,
      period_month: 7,
      period_year: 2026,
      base_salary: calculationResult.baseSalary,
      allowance: calculationResult.allowance,
      overtime_pay: calculationResult.overtimePay,
      deductions: calculationResult.absentDeduction,
      tax_deduction: calculationResult.taxDeduction,
      bpjs_deduction: calculationResult.bpjsDeduction,
      net_salary: calculationResult.netSalary,
      status: 'paid',
      paid_at: new Date().toISOString(),
    };

    db.payslips.push(newPayslip);

    // 5. Query verification
    expect(db.payslips.length).toBe(1);
    expect(db.payslips[0].profile_id).toBe('emp-101');
    expect(db.payslips[0].net_salary).toBe(calculationResult.netSalary);
    expect(db.payslips[0].status).toBe('paid');
  });
});
