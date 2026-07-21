'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Users, Wallet, TrendingUp, FileCheck, Briefcase, ChevronRight, Printer, X } from 'lucide-react';
import Link from 'next/link';

interface Payslip {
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
  status: string;
  paid_at?: string;
}

const MONTHS = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTHS_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [employeeCount, setEmployeeCount] = useState(0);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    const supabase = createClient();

    if (user.role === 'admin') {
      const [{ count }, { data: slips }] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'employee'),
        supabase.from('payslips').select('*').order('period_year', { ascending: false }).order('period_month', { ascending: false }),
      ]);
      setEmployeeCount(count || 0);
      setPayslips((slips as Payslip[]) || []);
    } else {
      const { data: slips } = await supabase
        .from('payslips')
        .select('*')
        .eq('profile_id', user.id)
        .order('period_year', { ascending: false })
        .order('period_month', { ascending: false });
      setPayslips((slips as Payslip[]) || []);
    }
    setLoadingData(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (!user) return null;

  const formatIDR = (num: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const totalPayroll = payslips.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.net_salary, 0);
  const processedCount = payslips.filter(p => p.status === 'paid').length;
  const avgNet = processedCount > 0 ? totalPayroll / processedCount : 0;

  const now = new Date();
  const last6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { month: d.getMonth() + 1, year: d.getFullYear(), label: MONTHS_SHORT[d.getMonth() + 1] };
  });
  const chartData = last6.map(m => ({
    ...m,
    val: payslips.filter(p => p.period_month === m.month && p.period_year === m.year && p.status === 'paid').reduce((s, p) => s + p.net_salary, 0),
  }));
  const maxChart = Math.max(...chartData.map(d => d.val), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800, color: '#e8eaf6', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          {user.role === 'admin' ? 'Dashboard Admin' : 'Dashboard Karyawan'}
        </h1>
        <p style={{ fontSize: '0.8rem', color: '#4a5270' }}>
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {user.role === 'admin' ? (
        <>
          {/* Stats */}
          {loadingData ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="stat-card" style={{ padding: '1.25rem', animation: 'pulse 2s infinite' }}>
                  <div style={{ height: '60px', background: '#151929', borderRadius: '8px' }} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {[
                { label: 'Total Karyawan', value: `${employeeCount} orang`, icon: Users },
                { label: 'Total Gaji Dibayarkan', value: formatIDR(totalPayroll), icon: Wallet },
                { label: 'Rata-Rata Gaji Bersih', value: formatIDR(avgNet), icon: TrendingUp },
                { label: 'Slip Gaji Terbit', value: `${processedCount} slip`, icon: FileCheck },
              ].map((m, i) => {
                const Icon = m.icon;
                return (
                  <div key={i} className="stat-card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#4a5270', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{m.label}</span>
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(79,114,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon style={{ width: '15px', height: '15px', color: '#4f72ff' }} />
                      </div>
                    </div>
                    <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#e8eaf6', letterSpacing: '-0.02em' }}>{m.value}</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Chart + Quick Links */}
          <div className="grid-chart-layout">
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#c0c8e8', marginBottom: '0.25rem' }}>Tren Pengeluaran Gaji (Bersih)</h3>
                <p style={{ fontSize: '0.72rem', color: '#4a5270' }}>6 bulan terakhir · hanya slip berstatus "Dibayar"</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', height: '160px' }}>
                {chartData.map((d, i) => {
                  const h = d.val > 0 ? (d.val / maxChart) * 100 : 0;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', height: '100%', justifyContent: 'flex-end' }}>
                      <div style={{ width: '100%', position: 'relative', height: '100%', display: 'flex', alignItems: 'flex-end' }}>
                        {h > 0
                          ? <div className="chart-bar" style={{ width: '100%', height: `${h}%`, minHeight: '4px' }} title={formatIDR(d.val)} />
                          : <div className="chart-bar-empty" style={{ width: '100%', height: '10px' }} />
                        }
                      </div>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#4a5270' }}>{d.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#c0c8e8', marginBottom: '0.2rem' }}>Akses Cepat</h3>
                <p style={{ fontSize: '0.72rem', color: '#4a5270' }}>Menu utama admin</p>
              </div>
              {[
                { href: '/dashboard/employees', label: 'Kelola Karyawan', icon: Users, color: '#4f72ff' },
                { href: '/dashboard/payroll', label: 'Proses Penggajian', icon: FileCheck, color: '#34d399' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1rem',
                    background: '#151929', border: '1px solid #1e2440', borderRadius: '10px', textDecoration: 'none', transition: 'border-color 0.2s',
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = item.color; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#1e2440'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <Icon style={{ width: '15px', height: '15px', color: item.color }} />
                      <span style={{ fontSize: '0.825rem', fontWeight: 600, color: '#c0c8e8' }}>{item.label}</span>
                    </div>
                    <ChevronRight style={{ width: '14px', height: '14px', color: '#4a5270' }} />
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* EMPLOYEE VIEW */
        <div className="grid-employee-layout">
          {/* Profile Card */}
          <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="avatar" style={{ width: '48px', height: '48px', fontSize: '1.25rem', borderRadius: '12px' }}>
                {user.full_name.charAt(0)}
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#e8eaf6' }}>{user.full_name}</div>
                <div style={{ fontSize: '0.68rem', color: '#4a5270', fontWeight: 600, marginTop: '0.2rem' }}>NIP: {user.nip}</div>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #1a1f33', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'Jabatan', value: user.position, icon: Briefcase },
                { label: 'Gaji Pokok', value: formatIDR(user.base_salary), icon: Wallet },
                { label: 'Tunjangan', value: formatIDR(user.allowance), icon: TrendingUp },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#4a5270', fontWeight: 500 }}>
                      <Icon style={{ width: '13px', height: '13px' }} />
                      {item.label}
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#c0c8e8' }}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Slip Gaji History */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #1a1f33' }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#c0c8e8' }}>Histori Slip Gaji</h3>
            </div>
            {loadingData ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#4a5270' }}>Memuat data...</div>
            ) : payslips.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#2d3660', fontSize: '0.8rem' }}>
                Belum ada slip gaji yang diterbitkan untuk akun Anda.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Periode</th>
                      <th>Gaji Bersih</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'center' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payslips.map(ps => (
                      <tr key={ps.id}>
                        <td style={{ fontWeight: 600, color: '#e8eaf6', whiteSpace: 'nowrap' }}>{MONTHS[ps.period_month]} {ps.period_year}</td>
                        <td style={{ fontWeight: 700, color: '#34d399', whiteSpace: 'nowrap' }}>{formatIDR(ps.net_salary)}</td>
                        <td><span className={ps.status === 'paid' ? 'badge badge-success' : 'badge badge-draft'}>{ps.status === 'paid' ? 'Dibayar' : 'Draft'}</span></td>
                        <td style={{ textAlign: 'center' }}>
                          <button onClick={() => setSelectedPayslip(ps)} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.875rem', whiteSpace: 'nowrap' }}>
                            <Printer style={{ width: '12px', height: '12px' }} />
                            Cetak
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payslip Print Modal */}
      {selectedPayslip && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.75)' }}>
          <div className="card" style={{ maxWidth: '580px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid #1a1f33' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#e8eaf6' }}>Slip Gaji Digital</h3>
              <button onClick={() => setSelectedPayslip(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a5270' }}>
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>
            {/* Printable Area */}
            <div id="printable-payslip" style={{ background: '#fff', color: '#111', padding: '2rem', borderRadius: '10px', fontFamily: 'monospace', fontSize: '0.78rem', lineHeight: 1.7 }}>
              <div style={{ textAlign: 'center', borderBottom: '2px dashed #ddd', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#0a0a1a', letterSpacing: '0.04em' }}>PT. ANTIGRAVITY TEKNOLOGI</h2>
                <p style={{ fontSize: '0.68rem', color: '#888', marginTop: '0.2rem' }}>Gedung High-Tech Lt. 4, Jakarta Barat</p>
                <div style={{ display: 'inline-block', background: '#eef2ff', color: '#3a5ce8', fontWeight: 700, fontSize: '0.65rem', padding: '0.3rem 1rem', borderRadius: '4px', marginTop: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  Slip Gaji Karyawan
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.4rem', marginBottom: '1rem', fontSize: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid #eee' }}>
                <div><span style={{ color: '#888' }}>Nama   : </span><strong>{selectedPayslip.full_name}</strong></div>
                <div style={{ textAlign: 'right' }}><span style={{ color: '#888' }}>Periode: </span><strong>{MONTHS[selectedPayslip.period_month]} {selectedPayslip.period_year}</strong></div>
                <div><span style={{ color: '#888' }}>NIP    : </span><strong>{selectedPayslip.nip}</strong></div>
                <div style={{ textAlign: 'right' }}><span style={{ color: '#888' }}>Divisi : </span><strong>{selectedPayslip.department_name || '-'}</strong></div>
              </div>
              {/* Earnings */}
              <div style={{ marginBottom: '0.75rem' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#444', borderBottom: '1px solid #eee', paddingBottom: '0.3rem', marginBottom: '0.4rem' }}>PENERIMAAN</div>
                {[
                  { label: '1. Gaji Pokok', val: selectedPayslip.base_salary },
                  { label: '2. Tunjangan', val: selectedPayslip.allowance },
                  { label: '3. Upah Lembur', val: selectedPayslip.overtime_pay },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.15rem 0', fontSize: '0.73rem' }}>
                    <span>{item.label}</span><span>{formatIDR(item.val)}</span>
                  </div>
                ))}
              </div>
              {/* Deductions */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#444', borderBottom: '1px solid #eee', paddingBottom: '0.3rem', marginBottom: '0.4rem' }}>POTONGAN</div>
                {[
                  { label: '1. PPh 21', val: selectedPayslip.tax_deduction },
                  { label: '2. BPJS (Kes + TK)', val: selectedPayslip.bpjs_deduction },
                  ...(selectedPayslip.deductions > 0 ? [{ label: '3. Potongan Absensi', val: selectedPayslip.deductions }] : []),
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.15rem 0', fontSize: '0.73rem' }}>
                    <span>{item.label}</span><span style={{ color: '#dc2626' }}>-{formatIDR(item.val)}</span>
                  </div>
                ))}
              </div>
              {/* Net */}
              <div style={{ borderTop: '2px dashed #ddd', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, color: '#0a0a1a', fontSize: '0.78rem' }}>
                <span>GAJI BERSIH (TAKE HOME PAY)</span>
                <span style={{ background: '#f0fdf4', color: '#15803d', padding: '0.3rem 0.875rem', borderRadius: '6px' }}>{formatIDR(selectedPayslip.net_salary)}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem', textAlign: 'center', fontSize: '0.68rem', color: '#888' }}>
                <div><p>Penerima,</p><div style={{ height: '36px' }} /><div style={{ borderBottom: '1px solid #aaa', color: '#0a0a1a', fontWeight: 700 }}>{selectedPayslip.full_name}</div></div>
                <div><p>HR Manager,</p><div style={{ height: '36px' }} /><div style={{ borderBottom: '1px solid #aaa', color: '#0a0a1a', fontWeight: 700 }}>Administrator</div></div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '1.25rem' }}>
              <button onClick={() => setSelectedPayslip(null)} className="btn-secondary">Tutup</button>
              <button onClick={() => window.print()} className="btn-primary">
                <Printer style={{ width: '14px', height: '14px' }} />
                Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
