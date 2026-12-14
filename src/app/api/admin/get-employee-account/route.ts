import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const empleadoId = searchParams.get('empleadoId');

    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY no configurada' },
        { status: 500 }
      );
    }

    if (!empleadoId) {
      return NextResponse.json({ error: 'empleadoId es obligatorio' }, { status: 400 });
    }

    const { data: usuario } = await supabaseAdmin
      .schema('academia')
      .from('usuarios')
      .select('id')
      .eq('empleado_id', empleadoId)
      .maybeSingle();

    if (!usuario) {
      return NextResponse.json({ registered: false }, { status: 200 });
    }

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.getUserById(
      usuario.id
    );
    if (authError) throw new Error(authError.message);

    return NextResponse.json(
      { registered: true, email: authData.user?.email || '' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching employee account:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
