export interface MockEmployee {
  id: string;
  nip: string;
  full_name: string;
  email: string;
  role: 'admin' | 'employee';
  department_name: string;
  position: string;
  base_salary: number;
  allowance: number;
  ptkpType: 'TK/0' | 'K/0' | 'K/1' | 'K/2' | 'K/3';
}

export interface MockAttendance {
  id: string;
  profile_id: string;
  date: string;
  status: 'present' | 'sick' | 'leave' | 'absent';
  check_in?: string;
  check_out?: string;
  overtime_hours: number;
}

export interface MockPayslip {
  id: string;
  profile_id: string;
  full_name: string;
  nip: string;
  department_name: string;
  period_month: number;
  period_year: number;
  base_salary: number;
  allowance: number;
  overtime_pay: number;
  deductions: number;
  tax_deduction: number;
  bpjs_deduction: number;
  net_salary: number;
  status: 'draft' | 'paid';
  paid_at?: string;
}

const DEFAULT_EMPLOYEES: MockEmployee[] = [
  {
    id: 'demo-admin-id',
    nip: 'NIP-19900101-001',
    full_name: 'Budi Santoso',
    email: 'admin@payroll.com',
    role: 'admin',
    department_name: 'Human Resources',
    position: 'HR Manager',
    base_salary: 8500000,
    allowance: 1500000,
    ptkpType: 'K/1',
  },
  {
    id: 'demo-employee-id',
    nip: 'NIP-19950512-042',
    full_name: 'Rian Wijaya',
    email: 'employee@payroll.com',
    role: 'employee',
    department_name: 'Information Technology',
    position: 'Senior Developer',
    base_salary: 5200000,
    allowance: 800000,
    ptkpType: 'TK/0',
  },
  {
    id: 'emp-003',
    nip: 'NIP-19980315-081',
    full_name: 'Siti Rahma',
    email: 'siti.rahma@company.com',
    role: 'employee',
    department_name: 'Finance & Accounting',
    position: 'Accountant',
    base_salary: 4800000,
    allowance: 500000,
    ptkpType: 'TK/0',
  },
  {
    id: 'emp-004',
    nip: 'NIP-20000922-115',
    full_name: 'Adi Wijaya',
    email: 'adi.wijaya@company.com',
    role: 'employee',
    department_name: 'Marketing',
    position: 'Graphic Designer',
    base_salary: 4200000,
    allowance: 400000,
    ptkpType: 'TK/0',
  },
];

const DEFAULT_ATTENDANCES: MockAttendance[] = [
  // Attendances for July 2026 for emp-002
  { id: 'att-1', profile_id: 'demo-employee-id', date: '2026-07-01', status: 'present', overtime_hours: 2 },
  { id: 'att-2', profile_id: 'demo-employee-id', date: '2026-07-02', status: 'present', overtime_hours: 0 },
  { id: 'att-3', profile_id: 'demo-employee-id', date: '2026-07-03', status: 'present', overtime_hours: 3 },
  { id: 'att-4', profile_id: 'demo-employee-id', date: '2026-07-06', status: 'present', overtime_hours: 1 },
  { id: 'att-5', profile_id: 'demo-employee-id', date: '2026-07-07', status: 'present', overtime_hours: 0 },
  { id: 'att-6', profile_id: 'demo-employee-id', date: '2026-07-08', status: 'absent', overtime_hours: 0 }, // 1 absent
  { id: 'att-7', profile_id: 'demo-employee-id', date: '2026-07-09', status: 'present', overtime_hours: 0 },
  { id: 'att-8', profile_id: 'demo-employee-id', date: '2026-07-10', status: 'present', overtime_hours: 4 },
];

const DEFAULT_PAYSLIPS: MockPayslip[] = [
  {
    id: 'ps-1',
    profile_id: 'demo-employee-id',
    full_name: 'Rian Wijaya',
    nip: 'NIP-19950512-042',
    department_name: 'Information Technology',
    period_month: 6,
    period_year: 2026,
    base_salary: 5200000,
    allowance: 800000,
    overtime_pay: 350000,
    deductions: 0,
    taxDeduction: 28500, // mapped to PPh 21
    tax_deduction: 28500,
    bpjs_deduction: 208000,
    net_salary: 6113500,
    status: 'paid',
    paid_at: '2026-06-25T10:00:00Z',
  } as any,
];

// Initialize LocalStorage Data if not present
export function initializeMockDb() {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem('mock_employees')) {
    localStorage.setItem('mock_employees', JSON.stringify(DEFAULT_EMPLOYEES));
  }
  if (!localStorage.getItem('mock_attendances')) {
    localStorage.setItem('mock_attendances', JSON.stringify(DEFAULT_ATTENDANCES));
  }
  if (!localStorage.getItem('mock_payslips')) {
    localStorage.setItem('mock_payslips', JSON.stringify(DEFAULT_PAYSLIPS));
  }
}

// Employees DAO
export function getEmployees(): MockEmployee[] {
  initializeMockDb();
  if (typeof window === 'undefined') return DEFAULT_EMPLOYEES;
  return JSON.parse(localStorage.getItem('mock_employees') || '[]');
}

export function saveEmployees(employees: MockEmployee[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mock_employees', JSON.stringify(employees));
}

// Attendances DAO
export function getAttendances(): MockAttendance[] {
  initializeMockDb();
  if (typeof window === 'undefined') return DEFAULT_ATTENDANCES;
  return JSON.parse(localStorage.getItem('mock_attendances') || '[]');
}

export function saveAttendances(attendances: MockAttendance[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mock_attendances', JSON.stringify(attendances));
}

// Payslips DAO
export function getPayslips(): MockPayslip[] {
  initializeMockDb();
  if (typeof window === 'undefined') return DEFAULT_PAYSLIPS;
  return JSON.parse(localStorage.getItem('mock_payslips') || '[]');
}

export function savePayslips(payslips: MockPayslip[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mock_payslips', JSON.stringify(payslips));
}
