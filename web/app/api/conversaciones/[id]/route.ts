import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Conversacion from '@/Models/Conversacion';
import Mensaje from '@/Models/Mensaje';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    await connectDB();
    const conversacion = await Conversacion.findById(params.id)
      .populate('proveedor_id', 'nombre email foto_perfil')
      .populate('cliente_id', 'nombre email foto_perfil');

    if (!conversacion) {
      return NextResponse.json({ error: 'Conversación no encontrada' }, { status: 404 });
    }

    // Verificar acceso
    const userId = session.user.id;
    if (conversacion.proveedor_id._id.toString() !== userId && conversacion.cliente_id._id.toString() !== userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const mensajes = await Mensaje.find({ conversacion_id: params.id }).sort({ fecha: 1 });

    return NextResponse.json({ conversacion, mensajes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener conversación' }, { status: 500 });
  }
}
