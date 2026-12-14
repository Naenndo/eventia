import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Usuario from '@/Models/Usuario';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const rol = (session.user as any)?.rol;
  if (rol !== 'admin') {
    return NextResponse.json({ error: 'Solo administradores' }, { status: 403 });
  }

  try {
    await connectDB();
    const proveedor = await Usuario.findById(params.id);
    if (!proveedor || proveedor.rol !== 'proveedor') {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    const body = await request.json();
    const { verificado } = body;

    if (verificado !== undefined) {
      proveedor.verificado = Boolean(verificado);
    }

    await proveedor.save();

    return NextResponse.json({
      success: true,
      message: verificado ? 'Proveedor verificado' : 'Verificación removida',
      proveedor: {
        _id: proveedor._id,
        nombre: proveedor.nombre,
        nombre_negocio: proveedor.nombre_negocio,
        verificado: proveedor.verificado,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al verificar proveedor' }, { status: 500 });
  }
}
