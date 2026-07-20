'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../supabase/client';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'employee';
  nip: string;
  base_salary: number;
  allowance: number;
  position: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function loadProfile(supabase: ReturnType<typeof createClient>, userId: string, email: string) {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('[Auth] Profile fetch error:', error.message);
      return null;
    }
    if (!profile) return null;

    return {
      id: userId,
      email,
      full_name: profile.full_name || email.split('@')[0],
      role: profile.role as 'admin' | 'employee',
      nip: profile.nip || '-',
      base_salary: Number(profile.base_salary),
      allowance: Number(profile.allowance),
      position: profile.position || 'Karyawan',
    } satisfies UserProfile;
  }

  useEffect(() => {
    const supabase = createClient();

    async function initAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await loadProfile(supabase, session.user.id, session.user.email || '');
          setUser(profile);
        }
      } catch (err) {
        console.error('[Auth] Session init failed:', err);
      } finally {
        setLoading(false);
      }
    }

    initAuth();

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const profile = await loadProfile(supabase, session.user.id, session.user.email || '');
        setUser(profile);
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setLoading(false);
        if (error.message.includes('Invalid login credentials')) {
          return { success: false, error: 'Email atau password salah.' };
        }
        return { success: false, error: error.message };
      }

      if (data?.user) {
        const profile = await loadProfile(supabase, data.user.id, data.user.email || '');
        if (!profile) {
          setLoading(false);
          return { success: false, error: 'Profil karyawan belum dikonfigurasi. Hubungi administrator.' };
        }
        setUser(profile);
        setLoading(false);
        router.push('/dashboard');
        return { success: true };
      }

      setLoading(false);
      return { success: false, error: 'Login gagal. Coba lagi.' };
    } catch (err: any) {
      setLoading(false);
      return { success: false, error: err.message || 'Terjadi kesalahan.' };
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('[Auth] Sign out error:', err);
    } finally {
      setUser(null);
      setLoading(false);
      router.push('/');
    }
  };

  const refreshUser = async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const profile = await loadProfile(supabase, session.user.id, session.user.email || '');
        setUser(profile);
      }
    } catch (err) {
      console.error('[Auth] Refresh user failed:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
