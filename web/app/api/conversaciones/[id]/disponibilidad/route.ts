import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Conversacion from '@/Models/Conversacion';
import Mensaje from '@/Models/Mensaje';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { disponible, mensaje, fecha_alternativa } = body;

    await connectDB();

    const conversacion = await Conversacion.findById(params.id);
    if (!conversacion) {
      return NextResponse.json({ error: 'Conversación no encontrada' }, { status: 404 });
    }

    // Verificar que el usuario es participante de la conversación
    const userId = session.user.id;
    const esProveedor = conversacion.proveedor_id.toString() === userId;
    const esCliente = conversacion.cliente_id.toString() === userId;
    if (!esProveedor && !esCliente) {
      return NextResponse.json({ error: 'No tienes acceso a esta conversación' }, { status: 403 });
    }

    // Verificar que es el proveedor quien marca disponibilidad
    if (!esProveedor) {
      return NextResponse.json({ error: 'Solo el proveedor puede marcar disponibilidad' }, { status: 403 });
    }

    const contenido = disponible
      ? `✅ Disponibilidad confirmada: ${mensaje || 'Tengo disponibilidad para esa fecha'}`
      : `❌ No disponible: ${mensaje || 'No tengo disponibilidad para esa fecha'}${fecha_alternativa ? `. Fecha alternativa: ${fecha_alternativa}` : ''}`;

    const msg = new Mensaje({
      conversacion_id: params.id,
      remitente_id: session.user.id,
      destinatario_id: conversacion.cliente_id,
      tipo: 'disponibilidad',
      contenido,
      disponibilidad: {
        disponible,
        mensaje: mensaje || (disponible ? 'Disponible' : 'No disponible'),
        fecha_alternativa: fecha_alternativa || ''
      }
    });
    await msg.save();

    await Conversacion.findByIdAndUpdate(params.id, {
      ultimo_mensaje: new Date(),
      no_leidos_cliente: conversacion.no_leidos_cliente + 1
    });

    return NextResponse.json(msg, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al marcar disponibilidad' }, { status: 500 });
  }
}
