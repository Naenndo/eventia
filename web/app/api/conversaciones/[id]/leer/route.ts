import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Conversacion from '@/Models/Conversacion';
import Mensaje from '@/Models/Mensaje';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    await connectDB();

    const conversacion = await Conversacion.findById(params.id);
    if (!conversacion) {
      return NextResponse.json({ error: 'Conversación no encontrada' }, { status: 404 });
    }

    const userId = session.user.id;
    const esProveedor = conversacion.proveedor_id.toString() === userId;
    const esCliente = conversacion.cliente_id.toString() === userId;
    if (!esProveedor && !esCliente) {
      return NextResponse.json({ error: 'No tienes acceso a esta conversación' }, { status: 403 });
    }

    // Marcar mensajes como leídos
    await Mensaje.updateMany(
      { conversacion_id: params.id, destinatario_id: userId, leido: false },
      { leido: true }
    );

    // Resetear contador de no leídos
    if (esProveedor) {
      await Conversacion.findByIdAndUpdate(params.id, { no_leidos_proveedor: 0 });
    } else {
      await Conversacion.findByIdAndUpdate(params.id, { no_leidos_cliente: 0 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al marcar como leído' }, { status: 500 });
  }
}
