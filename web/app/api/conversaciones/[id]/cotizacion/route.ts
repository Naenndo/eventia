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
    const { paquetes, precio_unico, descripcion_unico, incluye, extras, valida_hasta } = body;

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

    // Verificar que es el proveedor
    if (!esProveedor) {
      return NextResponse.json({ error: 'Solo el proveedor puede enviar cotización' }, { status: 403 });
    }

    // Validar que haya al menos un paquete o precio único
    if ((!paquetes || paquetes.length === 0) && !precio_unico) {
      return NextResponse.json({ error: 'Debes enviar al menos un paquete o un precio único' }, { status: 400 });
    }

    const contenido = paquetes && paquetes.length > 0
      ? `Cotización con ${paquetes.length} paquete(s)`
      : `Cotización: ${descripcion_unico} - $${precio_unico}`;

    const msg = new Mensaje({
      conversacion_id: params.id,
      remitente_id: session.user.id,
      destinatario_id: conversacion.cliente_id,
      tipo: 'cotizacion',
      contenido,
      cotizacion: {
        paquetes: paquetes || [],
        precio_unico: precio_unico || null,
        descripcion_unico: descripcion_unico || '',
        incluye: incluye || [],
        extras: extras || [],
        valida_hasta: valida_hasta ? new Date(valida_hasta) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });
    await msg.save();

    await Conversacion.findByIdAndUpdate(params.id, {
      estado: 'cotizacion_enviada',
      ultimo_mensaje: new Date(),
      no_leidos_cliente: conversacion.no_leidos_cliente + 1
    });

    return NextResponse.json(msg, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al enviar cotización' }, { status: 500 });
  }
}
