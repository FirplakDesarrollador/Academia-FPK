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

export async function POST(request: Request) {
  try {
    const { empleadoId, nombreCompleto, cargo } = await request.json();

    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY no configurada' },
        { status: 500 }
      );
    }

    if (!empleadoId || !nombreCompleto?.trim()) {
      return NextResponse.json(
        { error: 'El empleado y el nombre completo son obligatorios' },
        { status: 400 }
      );
    }

    const { error: empUpdateError } = await supabaseAdmin
      .from('empleados')
      .update({
        nombreCompleto: nombreCompleto.trim(),
        cargo: cargo?.trim() || null,
      })
      .eq('id', empleadoId);

    if (empUpdateError) {
      throw new Error(`Error actualizando el empleado: ${empUpdateError.message}`);
    }

    // Mantener sincronizado el nombre mostrado en la cuenta de Academia, si ya existe
    await supabaseAdmin
      .schema('academia')
      .from('usuarios')
      .update({ nombre_completo: nombreCompleto.trim() })
      .eq('empleado_id', empleadoId);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error updating employee:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
