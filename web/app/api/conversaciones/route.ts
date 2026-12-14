import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Conversacion from '@/Models/Conversacion';
import Mensaje from '@/Models/Mensaje';

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    await connectDB();
    const userId = session.user.id;
    const rol = (session.user as any)?.rol;

    let filter: any = {};
    if (rol === 'proveedor') {
      filter.proveedor_id = userId;
    } else if (rol === 'cliente') {
      filter.cliente_id = userId;
    }

    const conversaciones = await Conversacion.find(filter)
      .populate('proveedor_id', 'nombre email')
      .populate('cliente_id', 'nombre email')
      .sort({ ultimo_mensaje: -1 });

    return NextResponse.json(conversaciones);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener conversaciones' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { proveedor_id, mensaje_inicial } = body;

    if (!proveedor_id) {
      return NextResponse.json({ error: 'Falta el ID del proveedor' }, { status: 400 });
    }

    await connectDB();

    // Verificar que el usuario es un cliente (solo clientes inician conversaciones)
    const rol = (session.user as any)?.rol;
    if (rol !== 'cliente' && rol !== 'admin') {
      return NextResponse.json({ error: 'Solo los clientes pueden iniciar conversaciones' }, { status: 403 });
    }

    // Verificar que el proveedor existe y es un proveedor
    const Usuario = (await import('@/Models/Usuario')).default;
    const proveedor = await Usuario.findById(proveedor_id);
    if (!proveedor || proveedor.rol !== 'proveedor') {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    // Verificar si ya existe una conversación activa
    const existente = await Conversacion.findOne({
      proveedor_id,
      cliente_id: session.user.id,
      estado: { $in: ['activa', 'cotizacion_enviada'] }
    });

    if (existente) {
      return NextResponse.json(existente);
    }

    // Crear nueva conversación
    const conversacion = new Conversacion({
      proveedor_id,
      cliente_id: session.user.id,
      estado: 'activa'
    });
    await conversacion.save();

    // Enviar mensaje inicial si existe
    if (mensaje_inicial) {
      const mensaje = new Mensaje({
        conversacion_id: conversacion._id,
        remitente_id: session.user.id,
        destinatario_id: proveedor_id,
        tipo: 'texto',
        contenido: mensaje_inicial
      });
      await mensaje.save();
    }

    return NextResponse.json(conversacion, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al crear conversación' }, { status: 500 });
  }
}
