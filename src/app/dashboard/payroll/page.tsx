'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { calculatePayroll } from '@/lib/payrollCalculator';
import { profileSync } from '@/lib/profiling';
import { Play, CheckCircle, Clock, Award, Loader2 } from 'lucide-react';

interface Employee {
  id: string;
  full_name: string;
  nip: string;
  department_name: string;
  position: string;
  base_salary: number;
  allowance: number;
  ptkp_type: string;
}

interface CalculatedSlip {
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
}

export default function PayrollProcessingPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [inputs, setInputs] = useState<Record<string, { overtimeHours: number; absentDays: number }>>({});
  const [calculatedSlips, setCalculatedSlips] = useState<CalculatedSlip[]>([]);
  const [profilingLogs, setProfilingLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'calculated' | 'publishing' | 'published'>('idle');
  const [loadingData, setLoadingData] = useState(true);

  const MONTHS = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  const fetchEmployees = useCallback(async () => {
    setLoadingData(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('profiles')
      .select('*, departments(name)')
      .eq('role', 'employee')
      .order('full_name');

    const mapped: Employee[] = (data || []).map((e: any) => ({
      id: e.id,
      full_name: e.full_name,
      nip: e.nip || '-',
      department_name: e.departments?.name || '-',
      position: e.position || '-',
      base_salary: Number(e.base_salary),
      allowance: Number(e.allowance),
      ptkp_type: e.ptkp_type || 'TK/0',
    }));

    setEmployees(mapped);
    const initInputs: Record<string, { overtimeHours: number; absentDays: number }> = {};
    mapped.forEach(e => { initInputs[e.id] = { overtimeHours: 0, absentDays: 0 }; });
    setInputs(initInputs);
    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (user && user.role !== 'admin') { window.location.href = '/dashboard'; return; }
    fetchEmployees();
  }, [user, fetchEmployees]);

  const handleInputChange = (empId: string, field: 'overtimeHours' | 'absentDays', value: string) => {
    const v = Math.max(0, Number(value) || 0);
    setInputs(prev => ({ ...prev, [empId]: { ...prev[empId], [field]: v } }));
  };

  const handleCalculate = () => {
    setProfilingLogs([]);
    const logs: string[] = [];
    const results: CalculatedSlip[] = [];

    logs.push(`[SYSTEM] Memulai proses perhitungan penggajian massal...`);
    logs.push(`[SYSTEM] Target Periode: ${MONTHS[month]} ${year}`);
    logs.push(`[SYSTEM] Jumlah Karyawan: ${employees.length} orang.`);

    const profileResult = profileSync('Proses Kalkulasi Gaji Massal', () => {
      employees.forEach(emp => {
        const input = inputs[emp.id] || { overtimeHours: 0, absentDays: 0 };
        const ind = profileSync(`Kalkulasi: ${emp.nip}`, () =>
          calculatePayroll({
            baseSalary: emp.base_salary,
            allowance: emp.allowance,
            overtimeHours: input.overtimeHours,
            absentDays: input.absentDays,
            ptkpType: emp.ptkp_type as any,
          })
        );
        logs.push(`[PROFILING] ${emp.full_name} (${emp.nip}) → ${ind.durationMs.toFixed(4)} ms | Net: Rp${ind.result.netSalary.toLocaleString('id-ID')}`);
        results.push({
          id: `ps-${emp.id}-${month}-${year}`,
          profile_id: emp.id,
          full_name: emp.full_name,
          nip: emp.nip,
          department_name: emp.department_name,
          period_month: month,
          period_year: year,
          base_salary: ind.result.baseSalary,
          allowance: ind.result.allowance,
          overtime_pay: ind.result.overtimePay,
          deductions: ind.result.absentDeduction,
          tax_deduction: ind.result.taxDeduction,
          bpjs_deduction: ind.result.bpjsDeduction,
          net_salary: ind.result.netSalary,
          status: 'draft',
        });
      });
      return results;
    });

    logs.push(`[SYSTEM] Kalkulasi selesai.`);
    logs.push(`[PROFILING] Total Durasi Loop: ${profileResult.durationMs.toFixed(4)} ms.`);
    setProfilingLogs(logs);
    setCalculatedSlips(profileResult.result);
    setStatus('calculated');
  };

  const handlePublish = async () => {
    if (calculatedSlips.length === 0) return;
    setStatus('publishing');

    const supabase = createClient();

    // Delete existing payslips for same period (upsert)
    await supabase.from('payslips')
      .delete()
      .eq('period_month', month)
      .eq('period_year', year);

    // Insert new payslips
    const toInsert = calculatedSlips.map(s => ({
      profile_id: s.profile_id,
      full_name: s.full_name,
      nip: s.nip,
      department_name: s.department_name,
      period_month: s.period_month,
      period_year: s.period_year,
      base_salary: s.base_salary,
      allowance: s.allowance,
      overtime_pay: s.overtime_pay,
      deductions: s.deductions,
      tax_deduction: s.tax_deduction,
      bpjs_deduction: s.bpjs_deduction,
      net_salary: s.net_salary,
      status: 'paid',
      paid_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from('payslips').insert(toInsert);
    if (error) {
      setProfilingLogs(prev => [...prev, `[ERROR] Gagal menyimpan ke database: ${error.message}`]);
      setStatus('calculated');
      return;
    }

    setProfilingLogs(prev => [...prev, `[SYSTEM] ${calculatedSlips.length} slip gaji berhasil disimpan ke Supabase.`]);
    setStatus('published');
  };

  const formatIDR = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  const smallInput: React.CSSProperties = {
    width: '80px', padding: '0.4rem 0.625rem', textAlign: 'center',
    background: '#0a0c13', border: '1px solid #1e2440', borderRadius: '7px',
    color: '#e8eaf6', fontSize: '0.8rem', fontWeight: 700, outline: 'none',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800, color: '#e8eaf6', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Proses Perhitungan Slip Gaji
        </h1>
        <p style={{ fontSize: '0.8rem', color: '#4a5270' }}>
          Input variabel absensi & lembur, lalu proses PPh 21 & BPJS secara massal ke Supabase.
        </p>
      </div>

      {/* Period + Actions */}
      <div className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#4a5270', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>Bulan</label>
            <select value={month} onChange={e => { setMonth(Number(e.target.value)); setStatus('idle'); setCalculatedSlips([]); }} style={{ minWidth: '140px' }}>
              {MONTHS.map((m, i) => i > 0 && <option key={i} value={i}>{m}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#4a5270', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>Tahun</label>
            <select value={year} onChange={e => { setYear(Number(e.target.value)); setStatus('idle'); setCalculatedSlips([]); }}>
              {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem' }}>
          <button onClick={handleCalculate} disabled={employees.length === 0 || loadingData} className="btn-primary">
            <Play style={{ width: '14px', height: '14px' }} />
            Hitung Gaji
          </button>
          {status === 'calculated' && (
            <button onClick={handlePublish} className="btn-primary" style={{ background: 'linear-gradient(135deg,#059669,#10b981)' }}>
              <CheckCircle style={{ width: '14px', height: '14px' }} />
              Simpan ke Database
            </button>
          )}
          {status === 'publishing' && (
            <button disabled className="btn-primary" style={{ opacity: 0.6 }}>
              <Loader2 style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite' }} />
              Menyimpan...
            </button>
          )}
        </div>
      </div>

      {status === 'published' && (
        <div className="alert-success">
          <CheckCircle style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          Slip gaji {MONTHS[month]} {year} berhasil disimpan ke Supabase dan dapat dilihat oleh karyawan.
        </div>
      )}

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1rem' }}>
        {/* Input Table */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #1a1f33' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#c0c8e8', marginBottom: '0.2rem' }}>Variabel Input Bulanan</h3>
            <p style={{ fontSize: '0.72rem', color: '#4a5270' }}>Data diambil langsung dari Supabase · {employees.length} karyawan aktif</p>
          </div>
          <div style={{ padding: '0 1.5rem' }}>
            {loadingData ? (
              <div style={{ padding: '2.5rem', textAlign: 'center', color: '#4a5270', fontSize: '0.8rem' }}>Memuat data karyawan...</div>
            ) : employees.length === 0 ? (
              <div style={{ padding: '2.5rem', textAlign: 'center', color: '#2d3660', fontSize: '0.8rem' }}>
                Belum ada karyawan dengan role &quot;employee&quot; di database.
              </div>
            ) : employees.map((emp, i) => {
              const input = inputs[emp.id] || { overtimeHours: 0, absentDays: 0 };
              return (
                <div key={emp.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem',
                  padding: '0.875rem 0',
                  borderBottom: i < employees.length - 1 ? '1px solid #111428' : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <div className="avatar" style={{ width: '32px', height: '32px', borderRadius: '8px', fontSize: '0.75rem', flexShrink: 0 }}>
                      {emp.full_name.charAt(0)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#e8eaf6', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.full_name}</div>
                      <div style={{ fontSize: '0.68rem', color: '#4a5270', fontWeight: 600 }}>{emp.position} · {emp.ptkp_type}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ textAlign: 'center' }}>
                      <label style={{ display: 'block', fontSize: '0.6rem', color: '#4a5270', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>Lembur (jam)</label>
                      <input type="number" style={smallInput} value={input.overtimeHours} min={0}
                        onChange={e => handleInputChange(emp.id, 'overtimeHours', e.target.value)} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <label style={{ display: 'block', fontSize: '0.6rem', color: '#4a5270', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>Mangkir (hari)</label>
                      <input type="number" style={smallInput} value={input.absentDays} min={0}
                        onChange={e => handleInputChange(emp.id, 'absentDays', e.target.value)} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Profiling Console */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Clock style={{ width: '15px', height: '15px', color: '#4f72ff' }} />
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#c0c8e8' }}>Konsol Profiling</h3>
            </div>
            <p style={{ fontSize: '0.7rem', color: '#4a5270', lineHeight: 1.5 }}>
              Log performa waktu komputasi algoritma gaji real-time.
            </p>
          </div>
          <div className="log-console" style={{ flex: 1, minHeight: '250px', maxHeight: '400px' }}>
            {profilingLogs.length === 0
              ? <span style={{ fontStyle: 'italic', color: '#2d3660' }}>Tekan &ldquo;Hitung Gaji&rdquo; untuk melihat log komputasi...</span>
              : profilingLogs.map((log, i) => (
                <div key={i} className={log.startsWith('[PROFILING]') ? 'log-profiling' : log.startsWith('[ERROR]') ? '' : 'log-system'} style={log.startsWith('[ERROR]') ? { color: '#f87171' } : {}}>
                  {log}
                </div>
              ))}
          </div>
          {status !== 'idle' && (
            <div className={status === 'published' ? 'alert-success' : 'alert-info'} style={{ padding: '0.6rem 0.875rem' }}>
              <Award style={{ width: '13px', height: '13px', flexShrink: 0 }} />
              <span style={{ fontSize: '0.72rem' }}>
                {status === 'published' ? 'Data tersimpan di Supabase' : 'Algoritma PPh 21 Diverifikasi'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Results Table */}
      {calculatedSlips.length > 0 && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #1a1f33', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#c0c8e8', marginBottom: '0.2rem' }}>
                Hasil Kalkulasi — {MONTHS[month]} {year}
              </h3>
              <p style={{ fontSize: '0.72rem', color: '#4a5270' }}>
                {status === 'published' ? `Tersimpan di Supabase · ${calculatedSlips.length} slip gaji` : 'Draft — belum disimpan ke database'}
              </p>
            </div>
            <span className={status === 'published' ? 'badge badge-success' : 'badge badge-draft'}>
              {status === 'published' ? 'Tersimpan' : 'Draft'}
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Karyawan</th>
                  <th>Gaji Kotor</th>
                  <th>Pot. Absensi</th>
                  <th>BPJS</th>
                  <th>PPh 21</th>
                  <th>Gaji Bersih</th>
                </tr>
              </thead>
              <tbody>
                {calculatedSlips.map(s => {
                  const gross = s.base_salary + s.allowance + s.overtime_pay;
                  return (
                    <tr key={s.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#e8eaf6', fontSize: '0.85rem' }}>{s.full_name}</div>
                        <div style={{ fontSize: '0.68rem', color: '#4a5270', fontWeight: 600 }}>{s.nip}</div>
                      </td>
                      <td style={{ fontWeight: 600, color: '#c0c8e8' }}>{formatIDR(gross)}</td>
                      <td style={{ color: '#f87171' }}>-{formatIDR(s.deductions)}</td>
                      <td style={{ color: '#f87171' }}>-{formatIDR(s.bpjs_deduction)}</td>
                      <td style={{ color: '#f87171' }}>-{formatIDR(s.tax_deduction)}</td>
                      <td><span style={{ fontWeight: 800, color: '#34d399', fontSize: '0.875rem' }}>{formatIDR(s.net_salary)}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
