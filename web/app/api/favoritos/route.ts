import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Favorito from '@/Models/Favorito';

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    await connectDB();
    const favoritos = await Favorito.find({ cliente_id: session.user.id })
      .populate('proveedor_id', 'nombre nombre_negocio foto_perfil giro calificacion_promedio total_reseñas ubicacion precio_desde')
      .sort({ fecha: -1 });

    return NextResponse.json(favoritos);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener favoritos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { proveedor_id } = body;

    if (!proveedor_id) {
      return NextResponse.json({ error: 'Falta el ID del proveedor' }, { status: 400 });
    }

    await connectDB();

    // Verificar que no exista ya
    const existente = await Favorito.findOne({ cliente_id: session.user.id, proveedor_id });
    if (existente) {
      return NextResponse.json({ error: 'Ya está en favoritos' }, { status: 400 });
    }

    const favorito = new Favorito({
      cliente_id: session.user.id,
      proveedor_id
    });
    await favorito.save();

    return NextResponse.json(favorito, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al agregar favorito' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const proveedor_id = searchParams.get('proveedor_id');

    if (!proveedor_id) {
      return NextResponse.json({ error: 'Falta el ID del proveedor' }, { status: 400 });
    }

    await connectDB();
    await Favorito.deleteOne({ cliente_id: session.user.id, proveedor_id });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al eliminar favorito' }, { status: 500 });
  }
}
