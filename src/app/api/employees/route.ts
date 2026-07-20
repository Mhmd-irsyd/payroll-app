import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

// POST /api/employees — Buat karyawan baru (auth user + profile)
export async function POST(req: NextRequest) {
  try {
    const { email, password, fullName, nip, departmentId, position, baseSalary, allowance, ptkpType } = await req.json();

    if (!email || !password || !fullName || !nip || !position || !baseSalary) {
      return NextResponse.json({ error: 'Data tidak lengkap.' }, { status: 400 });
    }

    const supabaseAdmin = getAdminClient();

    // Buat auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const userId = authData.user!.id;

    // Update profil yang dibuat otomatis oleh trigger
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({
        nip,
        full_name: fullName,
        role: 'employee',
        department_id: departmentId || null,
        position,
        base_salary: Number(baseSalary),
        allowance: Number(allowance || 0),
        ptkp_type: ptkpType || 'TK/0',
      })
      .eq('id', userId);

    if (profileError) {
      // Rollback: hapus auth user jika profile gagal diupdate
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Karyawan berhasil dibuat.', userId }, { status: 201 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan server.' }, { status: 500 });
  }
}

// DELETE /api/employees?id=<user_id> — Hapus karyawan (auth user + profile terhapus via cascade)
export async function DELETE(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get('id');
    if (!userId) {
      return NextResponse.json({ error: 'User ID diperlukan.' }, { status: 400 });
    }

    const supabaseAdmin = getAdminClient();
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ message: 'Karyawan berhasil dihapus.' });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan server.' }, { status: 500 });
  }
}
