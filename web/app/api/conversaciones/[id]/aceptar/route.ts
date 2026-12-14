import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Conversacion from '@/Models/Conversacion';
import Mensaje from '@/Models/Mensaje';
import Evento from '@/Models/Evento';
import { checkEmpalme, resolveGoogleMapsUrl } from '@/lib/utils';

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
    const { mensaje_id, paquete_seleccionado, extras_seleccionados } = body;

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

    // Verificar que es el cliente
    if (!esCliente) {
      return NextResponse.json({ error: 'Solo el cliente puede aceptar la cotización' }, { status: 403 });
    }

    const mensajeCotizacion = await Mensaje.findById(mensaje_id);
    if (!mensajeCotizacion || mensajeCotizacion.tipo !== 'cotizacion') {
      return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 });
    }

    // Calcular total
    let total = 0;
    if (paquete_seleccionado && mensajeCotizacion.cotizacion?.paquetes) {
      const paquete = mensajeCotizacion.cotizacion.paquetes.find((p: any) => p.nombre === paquete_seleccionado);
      if (paquete) total += paquete.precio;
    } else if (mensajeCotizacion.cotizacion?.precio_unico) {
      total += mensajeCotizacion.cotizacion.precio_unico;
    }

    if (extras_seleccionados && mensajeCotizacion.cotizacion?.extras) {
      extras_seleccionados.forEach((extraNombre: string) => {
        const extra = mensajeCotizacion.cotizacion.extras.find((e: any) => e.nombre === extraNombre);
        if (extra) total += extra.precio;
      });
    }

    const anticipo = Math.ceil(total * 0.5);

    // Crear evento en la agenda del proveedor
    const count = await Evento.countDocuments();
    const numero_evento = `EVT-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

    // Obtener datos del formulario inicial
    const formularioMsg = await Mensaje.findOne({ conversacion_id: params.id, tipo: 'formulario_inicial' });
    const formData = formularioMsg?.formulario || {};

    const nuevoEvento = new Evento({
      numero_evento,
      cliente_nombre: (session.user as any).name || 'Cliente',
      cliente_telefono: '',
      tipo_evento: formData.tipo_evento || 'Evento',
      fecha_evento: formData.fecha && formData.fecha !== 'por_definir' ? new Date(formData.fecha) : new Date(),
      hora_inicio: formData.hora_inicio && formData.hora_inicio !== 'por_definir' ? formData.hora_inicio : '18:00',
      hora_fin: formData.hora_fin && formData.hora_fin !== 'por_definir' ? formData.hora_fin : '20:00',
      lugar_url: formData.ubicacion || '',
      tiempo_servicio: formData.duracion_servicio || '1 hora',
      codigo_vestimenta: false,
      peticion_cancion: false,
      precio_original: total,
      anticipo_pagado: anticipo,
      nuevo_precio_total: total,
      saldo_liquidar: total - anticipo,
      proveedor_id: conversacion.proveedor_id,
      cliente_id: conversacion.cliente_id,
      creado_por: 'plataforma',
      estado_contratacion: 'confirmado',
      anticipo_pagado_app: true,
      notas: formData.notas || ''
    });

    const savedEvento = await nuevoEvento.save();

    // Actualizar conversación
    await Conversacion.findByIdAndUpdate(params.id, {
      estado: 'evento_agendado',
      evento_id: savedEvento._id,
      cotizacion_aceptada: true,
      ultimo_mensaje: new Date()
    });

    // Enviar mensaje de sistema
    const msgSistema = new Mensaje({
      conversacion_id: params.id,
      remitente_id: session.user.id,
      destinatario_id: conversacion.proveedor_id,
      tipo: 'sistema',
      contenido: `✅ Cotización aceptada. Evento ${numero_evento} creado en la agenda. Anticipo: $${anticipo.toLocaleString('es-MX')} MXN`
    });
    await msgSistema.save();

    return NextResponse.json({
      success: true,
      evento_id: savedEvento._id,
      numero_evento,
      total,
      anticipo,
      saldo: total - anticipo
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al aceptar cotización' }, { status: 500 });
  }
}
