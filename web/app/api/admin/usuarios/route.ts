import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Usuario from '@/Models/Usuario';

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const rolFilter = searchParams.get('rol') || '';
    const planFilter = searchParams.get('plan') || '';

    let filter: any = {};
    if (search) {
      filter.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { nombre_negocio: { $regex: search, $options: 'i' } }
      ];
    }
    if (rolFilter) filter.rol = rolFilter;
    if (planFilter) filter.plan = planFilter;

    const usuarios = await Usuario.find(filter)
      .select('-password_hash')
      .sort({ fecha_registro: -1 });

    return NextResponse.json(usuarios);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener usuarios' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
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
    const body = await request.json();
    const { userId, plan, rol: nuevoRol, activo } = body;

    if (!userId) {
      return NextResponse.json({ error: 'Falta el ID del usuario' }, { status: 400 });
    }

    const usuario = await Usuario.findById(userId);
    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    if (plan) usuario.plan = plan;
    if (nuevoRol) usuario.rol = nuevoRol;
    if (activo !== undefined) usuario.disponible = activo;

    await usuario.save();

    return NextResponse.json({
      success: true,
      message: 'Usuario actualizado',
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        plan: usuario.plan,
        disponible: usuario.disponible,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al actualizar usuario' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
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
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: 'Falta el ID del usuario' }, { status: 400 });
    }

    // No permitir eliminar al propio admin
    if (userId === session.user.id) {
      return NextResponse.json({ error: 'No puedes eliminar tu propia cuenta' }, { status: 400 });
    }

    const usuario = await Usuario.findById(userId);
    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // No permitir eliminar otros admins
    if (usuario.rol === 'admin') {
      return NextResponse.json({ error: 'No se pueden eliminar cuentas de administrador' }, { status: 403 });
    }

    await Usuario.findByIdAndDelete(userId);

    return NextResponse.json({ success: true, message: 'Usuario eliminado' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al eliminar usuario' }, { status: 500 });
  }
}
