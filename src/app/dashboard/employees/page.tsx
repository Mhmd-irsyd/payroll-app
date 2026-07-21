'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Plus, Search, Edit2, Trash2, X, AlertCircle, Loader2 } from 'lucide-react';

interface Department { id: string; name: string; }

interface Employee {
  id: string;
  full_name: string;
  nip: string;
  role: string;
  department_id: string | null;
  department_name?: string;
  position: string;
  base_salary: number;
  allowance: number;
  ptkp_type: string;
  email?: string;
}

export default function EmployeesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingData, setLoadingData] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nip, setNip] = useState('');
  const [deptId, setDeptId] = useState('');
  const [position, setPosition] = useState('');
  const [baseSalary, setBaseSalary] = useState('');
  const [allowance, setAllowance] = useState('');
  const [ptkp, setPtkp] = useState('TK/0');

  const fetchData = useCallback(async () => {
    setLoadingData(true);
    const supabase = createClient();
    const [{ data: empData }, { data: deptData }] = await Promise.all([
      supabase.from('profiles').select('*, departments(id, name)').eq('role', 'employee').order('full_name'),
      supabase.from('departments').select('*').order('name'),
    ]);
    setDepartments((deptData as Department[]) || []);
    const mapped: Employee[] = (empData || []).map((e: any) => ({
      ...e,
      department_name: e.departments?.name || '-',
    }));
    setEmployees(mapped);
    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (user && user.role !== 'admin') { window.location.href = '/dashboard'; return; }
    fetchData();
  }, [user, fetchData]);

  const openAdd = () => {
    setEditingEmployee(null);
    setFullName(''); setEmail(''); setPassword('');
    setNip(`NIP-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`);
    setDeptId(departments[0]?.id || ''); setPosition('');
    setBaseSalary('4000000'); setAllowance('500000'); setPtkp('TK/0');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFullName(emp.full_name); setEmail(''); setPassword('');
    setNip(emp.nip); setDeptId(emp.department_id || '');
    setPosition(emp.position); setBaseSalary(String(emp.base_salary));
    setAllowance(String(emp.allowance)); setPtkp(emp.ptkp_type || 'TK/0');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName || !nip || !position || !baseSalary) { setErrorMsg('Semua kolom wajib diisi.'); return; }
    if (!editingEmployee && (!email || !password)) { setErrorMsg('Email dan password wajib diisi untuk karyawan baru.'); return; }

    setSaving(true);
    const supabase = createClient();

    if (editingEmployee) {
      // UPDATE existing profile
      const { error } = await supabase.from('profiles').update({
        full_name: fullName, nip,
        department_id: deptId || null, position,
        base_salary: Number(baseSalary), allowance: Number(allowance || 0),
        ptkp_type: ptkp,
      }).eq('id', editingEmployee.id);

      if (error) { setErrorMsg(error.message); setSaving(false); return; }
    } else {
      // CREATE new user via API route
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email, password, fullName, nip,
          departmentId: deptId || null, position,
          baseSalary: Number(baseSalary), allowance: Number(allowance || 0),
          ptkpType: ptkp,
        }),
      });
      const result = await res.json();
      if (!res.ok) { setErrorMsg(result.error || 'Gagal membuat karyawan.'); setSaving(false); return; }
    }

    await fetchData();
    setSaving(false);
    setIsModalOpen(false);
  };

  const handleDelete = async (emp: Employee) => {
    if (!confirm(`Hapus karyawan "${emp.full_name}"? Akun dan semua datanya akan dihapus permanen.`)) return;
    const res = await fetch(`/api/employees?id=${emp.id}`, { method: 'DELETE' });
    if (res.ok) { await fetchData(); }
    else { const r = await res.json(); alert(r.error || 'Gagal menghapus karyawan.'); }
  };

  const filtered = employees.filter(e =>
    e.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.nip.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatIDR = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  const inputStyle: React.CSSProperties = {
    background: '#0a0c13', border: '1px solid #1e2440', borderRadius: '8px',
    color: '#e8eaf6', padding: '0.575rem 0.875rem', fontSize: '0.825rem',
    width: '100%', outline: 'none',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#5a6380',
    textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800, color: '#e8eaf6', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>Data Karyawan</h1>
          <p style={{ fontSize: '0.8rem', color: '#4a5270' }}>Kelola profil dan struktur gaji seluruh karyawan</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus style={{ width: '15px', height: '15px' }} />
          Tambah Karyawan
        </button>
      </div>

      {/* Table Card */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #1a1f33', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: '280px', minWidth: 0 }}>
            <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: '14px', height: '14px', color: '#4a5270' }} />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Cari nama atau NIP..."
              style={{ ...inputStyle, paddingLeft: '2.25rem' }} />
          </div>
          <span style={{ fontSize: '0.75rem', color: '#4a5270', marginLeft: 'auto' }}>
            {loadingData ? '...' : `${filtered.length} karyawan`}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Jabatan / Departemen</th>
                <th>Gaji Pokok</th>
                <th>Tunjangan</th>
                <th>PTKP</th>
                <th style={{ textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loadingData ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#4a5270' }}>Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#2d3660' }}>Tidak ada data karyawan.</td></tr>
              ) : filtered.map(emp => (
                <tr key={emp.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar" style={{ width: '34px', height: '34px', borderRadius: '9px', fontSize: '0.8rem', flexShrink: 0 }}>
                        {emp.full_name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#e8eaf6', fontSize: '0.85rem' }}>{emp.full_name}</div>
                        <div style={{ fontSize: '0.68rem', color: '#4a5270', fontWeight: 600 }}>{emp.nip}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#c0c8e8', fontSize: '0.82rem' }}>{emp.position}</div>
                    <div style={{ fontSize: '0.72rem', color: '#4a5270' }}>{emp.department_name}</div>
                  </td>
                  <td style={{ fontWeight: 700, color: '#e8eaf6' }}>{formatIDR(emp.base_salary)}</td>
                  <td style={{ color: '#c0c8e8' }}>{formatIDR(emp.allowance)}</td>
                  <td>
                    <span style={{ background: '#151929', border: '1px solid #1e2440', borderRadius: '6px', padding: '0.2rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a6380' }}>
                      {emp.ptkp_type || 'TK/0'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.375rem' }}>
                      <button onClick={() => openEdit(emp)} style={{ background: 'rgba(79,114,255,0.08)', border: '1px solid rgba(79,114,255,0.2)', borderRadius: '7px', padding: '0.45rem', cursor: 'pointer', color: '#7b9fff', display: 'flex' }} title="Edit">
                        <Edit2 style={{ width: '13px', height: '13px' }} />
                      </button>
                      <button onClick={() => handleDelete(emp)} style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '7px', padding: '0.45rem', cursor: 'pointer', color: '#f87171', display: 'flex' }} title="Hapus">
                        <Trash2 style={{ width: '13px', height: '13px' }} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.7)' }}>
          <div className="card" style={{ maxWidth: '520px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid #1a1f33' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#e8eaf6' }}>{editingEmployee ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a5270' }}><X style={{ width: '18px', height: '18px' }} /></button>
            </div>

            {errorMsg && (
              <div className="alert-error" style={{ marginBottom: '1rem' }}>
                <AlertCircle style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div>
                <label style={labelStyle}>Nama Lengkap</label>
                <input style={inputStyle} value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Siti Aminah" />
              </div>

              {!editingEmployee && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={labelStyle}>Email (Login)</label>
                    <input type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} placeholder="siti@company.com" />
                  </div>
                  <div>
                    <label style={labelStyle}>Password</label>
                    <input type="password" style={inputStyle} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 karakter" />
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>NIP</label>
                  <input style={inputStyle} value={nip} onChange={e => setNip(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Jabatan</label>
                  <input style={inputStyle} value={position} onChange={e => setPosition(e.target.value)} placeholder="Senior Developer" />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Departemen</label>
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={deptId} onChange={e => setDeptId(e.target.value)}>
                  <option value="">— Pilih Departemen —</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>Gaji Pokok (IDR)</label>
                  <input type="number" style={inputStyle} value={baseSalary} onChange={e => setBaseSalary(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Tunjangan (IDR)</label>
                  <input type="number" style={inputStyle} value={allowance} onChange={e => setAllowance(e.target.value)} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Kategori PTKP (PPh 21)</label>
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={ptkp} onChange={e => setPtkp(e.target.value)}>
                  <option value="TK/0">TK/0 — Single, tidak ada tanggungan</option>
                  <option value="K/0">K/0 — Menikah, tanpa tanggungan</option>
                  <option value="K/1">K/1 — Menikah, 1 tanggungan</option>
                  <option value="K/2">K/2 — Menikah, 2 tanggungan</option>
                  <option value="K/3">K/3 — Menikah, 3 tanggungan</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #1a1f33' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Batal</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <><Loader2 style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite' }} />Menyimpan...</> : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
