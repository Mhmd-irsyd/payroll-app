'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  LogOut,
  Shield,
  Menu,
  X,
  Zap,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0a0c13', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid #1e2440', borderTopColor: '#4f72ff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ fontSize: '0.8rem', color: '#4a5270', fontWeight: 600 }}>Memuat sesi...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'employee'] },
    { name: 'Data Karyawan', href: '/dashboard/employees', icon: Users, roles: ['admin'] },
    { name: 'Proses Penggajian', href: '/dashboard/payroll', icon: FileSpreadsheet, roles: ['admin'] },
  ];
  const allowedNavItems = navItems.filter(item => item.roles.includes(user.role));

  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div style={{ padding: '1.25rem 1.25rem 1rem', borderBottom: '1px solid #1a1f33', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(79,114,255,0.12)', border: '1px solid rgba(79,114,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Zap style={{ width: '16px', height: '16px', color: '#4f72ff' }} />
        </div>
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#e8eaf6', letterSpacing: '-0.01em' }}>PayrollApp</div>
          <div style={{ fontSize: '0.65rem', color: '#4a5270', fontWeight: 600 }}>BNSP Analis Program</div>
        </div>
      </div>

      {/* User Card */}
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #1a1f33' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="avatar" style={{ width: '36px', height: '36px', fontSize: '0.875rem' }}>
            {user.full_name.charAt(0).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#c0c8e8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.full_name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '0.2rem' }}>
              <Shield style={{ width: '10px', height: '10px', color: user.role === 'admin' ? '#7b9fff' : '#34d399' }} />
              <span className={user.role === 'admin' ? 'badge badge-admin' : 'badge badge-employee'} style={{ padding: '0.1rem 0.4rem', fontSize: '0.6rem' }}>
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ padding: '1rem 0.75rem', flex: 1, overflowY: 'auto' }}>
        <div className="section-title">Menu</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {allowedNavItems.map(item => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                <span>{item.name}</span>
                {isActive && <ChevronRight style={{ width: '14px', height: '14px', marginLeft: 'auto', opacity: 0.5 }} />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div style={{ padding: '0.75rem', borderTop: '1px solid #1a1f33' }}>
        <button
          onClick={signOut}
          className="btn-danger"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          <LogOut style={{ width: '14px', height: '14px' }} />
          <span>Keluar</span>
        </button>
      </div>
    </>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#0a0c13' }}>
      <style>{`@keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }`}</style>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }} />
      )}

      {/* Sidebar Mobile */}
      <div style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, width: '240px',
        display: 'flex', flexDirection: 'column',
        background: '#0f1220', borderRight: '1px solid #1a1f33',
        transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
      }}
        className="md:hidden"
      >
        <SidebarContent />
      </div>

      {/* Sidebar Desktop */}
      <div
        className="hidden md:flex"
        style={{ width: '240px', flexShrink: 0, position: 'sticky', top: 0, height: '100vh', flexDirection: 'column', background: '#0f1220', borderRight: '1px solid #1a1f33' }}
      >
        <SidebarContent />
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Mobile Topbar */}
        <div className="md:hidden" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1rem', borderBottom: '1px solid #1a1f33', background: '#0f1220' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Zap style={{ width: '18px', height: '18px', color: '#4f72ff' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 800, color: '#e8eaf6' }}>PayrollApp</span>
          </div>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5a6380', padding: '0.25rem' }}>
            {isSidebarOpen ? <X style={{ width: '20px', height: '20px' }} /> : <Menu style={{ width: '20px', height: '20px' }} />}
          </button>
        </div>

        {/* Topbar Desktop */}
        <div className="hidden md:flex" style={{ alignItems: 'center', justifyContent: 'flex-end', padding: '0.875rem 2rem', borderBottom: '1px solid #1a1f33', background: '#0f1220' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.7rem', color: '#4a5270', fontWeight: 600 }}>NIP: {user.nip}</div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#c0c8e8' }}>{user.full_name}</div>
            </div>
            <div className="avatar" style={{ width: '34px', height: '34px', fontSize: '0.8rem' }}>
              {user.full_name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '1.75rem 2rem', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
