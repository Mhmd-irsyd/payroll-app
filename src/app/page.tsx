'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { Mail, Lock, LogIn, Zap } from 'lucide-react';

export default function LoginPage() {
  const { signIn, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    if (!email || !password) {
      setErrorMsg('Email dan Password wajib diisi.');
      setIsSubmitting(false);
      return;
    }

    const result = await signIn(email, password);
    if (!result.success) {
      setErrorMsg(result.error || 'Login gagal.');
    }
    setIsSubmitting(false);
  };

  return (
    <main
      style={{ minHeight: '100vh', background: '#0a0c13' }}
      className="flex flex-col justify-center items-center px-4"
    >
      {/* Ambient Glow */}
      <div style={{
        position: 'fixed', top: '15%', left: '50%', transform: 'translateX(-50%)',
        width: 'min(700px, 100vw)', height: '400px',
        background: 'radial-gradient(ellipse, rgba(79,114,255,0.05) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 0
      }} />

      <div style={{ width: '100%', maxWidth: '380px', position: 'relative', zIndex: 1 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '50px', height: '50px', borderRadius: '14px',
            background: 'rgba(79,114,255,0.1)', border: '1px solid rgba(79,114,255,0.2)',
            marginBottom: '1rem'
          }}>
            <Zap style={{ width: '22px', height: '22px', color: '#4f72ff' }} />
          </div>
          <h1 style={{
            fontSize: '1.5rem', fontWeight: 800, color: '#e8eaf6',
            letterSpacing: '-0.02em', marginBottom: '0.25rem'
          }}>
            Sistem Penggajian
          </h1>
          <p style={{ fontSize: '0.78rem', color: '#4a5270', fontWeight: 500 }}>
            Analis Program BNSP · SKM-2019-62010-02
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: '1.75rem' }}>

          {errorMsg && (
            <div className="alert-error" style={{ marginBottom: '1.25rem' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f87171', flexShrink: 0 }} />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{
                display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#5a6380',
                textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem'
              }}>
                Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', width: '14px', height: '14px', color: '#4a5270' }} />
                <input
                  type="email"
                  id="login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@perusahaan.com"
                  autoComplete="email"
                  className="input-field input-field-icon"
                />
              </div>
            </div>

            <div>
              <label style={{
                display: 'block', fontSize: '0.68rem', fontWeight: 700, color: '#5a6380',
                textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem'
              }}>
                Kata Sandi
              </label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', width: '14px', height: '14px', color: '#4a5270' }} />
                <input
                  type="password"
                  id="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="input-field input-field-icon"
                />
              </div>
            </div>

            <button
              type="submit"
              id="login-submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '0.8rem' }}
              disabled={loading || isSubmitting}
            >
              <LogIn style={{ width: '15px', height: '15px' }} />
              {isSubmitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p style={{ fontSize: '0.68rem', color: '#2d3660', textAlign: 'center', marginTop: '1.25rem', lineHeight: 1.5 }}>
            Hubungi administrator jika Anda lupa kata sandi atau belum memiliki akun.
          </p>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.68rem', color: '#1e2440' }}>
          PT. Antigravity Teknologi · Sistem Penggajian v1.0
        </p>
      </div>
    </main>
  );
}
