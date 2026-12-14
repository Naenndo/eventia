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
    const { tipo_evento, fecha, hora_inicio, hora_fin, duracion_servicio, ubicacion, notas } = body;

    if (!tipo_evento) {
      return NextResponse.json({ error: 'El tipo de evento es requerido' }, { status: 400 });
    }

    await connectDB();

    const conversacion = await Conversacion.findById(params.id);
    if (!conversacion) {
      return NextResponse.json({ error: 'Conversación no encontrada' }, { status: 404 });
    }

    // Verificar que el usuario es participante
    const userId = session.user.id;
    const esProveedor = conversacion.proveedor_id.toString() === userId;
    const esCliente = conversacion.cliente_id.toString() === userId;
    if (!esProveedor && !esCliente) {
      return NextResponse.json({ error: 'No tienes acceso a esta conversación' }, { status: 403 });
    }

    // Verificar que es el cliente quien envía el formulario
    if (!esCliente) {
      return NextResponse.json({ error: 'Solo el cliente puede enviar el formulario inicial' }, { status: 403 });
    }

    // Verificar que no se haya enviado ya
    if (conversacion.formulario_enviado) {
      return NextResponse.json({ error: 'El formulario ya fue enviado' }, { status: 400 });
    }

    // Crear mensaje de tipo formulario_inicial
    const contenido = `📋 Formulario de Evento\nTipo: ${tipo_evento}\nFecha: ${fecha || 'Por definir'}\nHorario: ${hora_inicio || 'Por definir'} - ${hora_fin || 'Por definir'}\nDuración: ${duracion_servicio}\nUbicación: ${ubicacion || 'Por definir'}\nNotas: ${notas || 'Sin notas'}`;

    const mensaje = new Mensaje({
      conversacion_id: params.id,
      remitente_id: session.user.id,
      destinatario_id: conversacion.proveedor_id,
      tipo: 'formulario_inicial',
      contenido,
      formulario: {
        tipo_evento,
        fecha: fecha || 'por_definir',
        hora_inicio: hora_inicio || 'por_definir',
        hora_fin: hora_fin || 'por_definir',
        duracion_servicio,
        ubicacion: ubicacion || 'por_definir',
        notas
      }
    });
    await mensaje.save();

    // Actualizar conversación
    await Conversacion.findByIdAndUpdate(params.id, {
      formulario_enviado: true,
      ultimo_mensaje: new Date(),
      no_leidos_proveedor: conversacion.no_leidos_proveedor + 1
    });

    return NextResponse.json(mensaje, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al enviar formulario' }, { status: 500 });
  }
}
