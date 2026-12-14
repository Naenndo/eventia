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
    const { contenido, tipo = 'texto' } = body;

    if (!contenido) {
      return NextResponse.json({ error: 'El mensaje no puede estar vacío' }, { status: 400 });
    }

    await connectDB();

    const conversacion = await Conversacion.findById(params.id);
    if (!conversacion) {
      return NextResponse.json({ error: 'Conversación no encontrada' }, { status: 404 });
    }

    const userId = session.user.id;
    const esProveedor = conversacion.proveedor_id.toString() === userId;
    const esCliente = conversacion.cliente_id.toString() === userId;

    // Verificar que el usuario es participante de la conversación
    if (!esProveedor && !esCliente) {
      return NextResponse.json({ error: 'No tienes acceso a esta conversación' }, { status: 403 });
    }

    const destinatarioId = esProveedor ? conversacion.cliente_id : conversacion.proveedor_id;

    const mensaje = new Mensaje({
      conversacion_id: params.id,
      remitente_id: userId,
      destinatario_id: destinatarioId,
      tipo,
      contenido
    });
    await mensaje.save();

    // Actualizar último mensaje y contador de no leídos
    const update: any = { ultimo_mensaje: new Date() };
    if (esProveedor) {
      update.no_leidos_cliente = conversacion.no_leidos_cliente + 1;
    } else {
      update.no_leidos_proveedor = conversacion.no_leidos_proveedor + 1;
    }
    await Conversacion.findByIdAndUpdate(params.id, update);

    return NextResponse.json(mensaje, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al enviar mensaje' }, { status: 500 });
  }
}
