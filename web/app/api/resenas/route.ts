import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import mongoose from 'mongoose';
import Reseña from '@/Models/Reseña';
import Evento from '@/Models/Evento';
import Usuario from '@/Models/Usuario';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const proveedor_id = searchParams.get('proveedor_id');
  const evento_id = searchParams.get('evento_id');

  try {
    await connectDB();

    let filter: any = {};
    if (proveedor_id) filter.proveedor_id = proveedor_id;
    if (evento_id) filter.evento_id = evento_id;

    const resenas = await Reseña.find(filter)
      .populate('cliente_id', 'nombre foto_perfil')
      .populate('proveedor_id', 'nombre nombre_negocio')
      .sort({ fecha: -1 });

    return NextResponse.json(resenas);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener reseñas' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { evento_id, calificacion, comentario, fotos } = body;

    if (!evento_id || !calificacion || !comentario) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    await connectDB();

    const evento = await Evento.findById(evento_id);
    if (!evento) {
      return NextResponse.json({ error: 'Evento no encontrado' }, { status: 404 });
    }

    // Verificar que el cliente es el dueño del evento
    if (evento.cliente_id?.toString() !== session.user.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    // Verificar que el evento está completado
    if (evento.estado_contratacion !== 'completado') {
      return NextResponse.json({ error: 'Solo puedes reseñar eventos completados' }, { status: 400 });
    }

    // Verificar que el anticipo se pagó por la plataforma
    if (!evento.anticipo_pagado_app) {
      return NextResponse.json({ error: 'Solo se pueden reseñar eventos pagados por la plataforma' }, { status: 400 });
    }

    // Verificar que no exista reseña previa
    const reseñaExistente = await Reseña.findOne({ evento_id });
    if (reseñaExistente) {
      return NextResponse.json({ error: 'Ya has reseñado este evento' }, { status: 400 });
    }

    const nuevaReseña = new Reseña({
      evento_id,
      cliente_id: session.user.id,
      proveedor_id: evento.proveedor_id,
      calificacion,
      comentario,
      fotos: fotos || [],
      verificada: true
    });

    await nuevaReseña.save();

    // Actualizar calificación del proveedor
    const reseñas = await Reseña.find({ proveedor_id: evento.proveedor_id, verificada: true });
    const suma = reseñas.reduce((acc, r) => acc + r.calificacion, 0);
    const promedio = Math.round((suma / reseñas.length) * 10) / 10;

    const UsuarioModel = Usuario;
    await UsuarioModel.findByIdAndUpdate(evento.proveedor_id, {
      calificacion_promedio: promedio,
      total_reseñas: reseñas.length
    });

    // Actualizar evento con la reseña
    await Evento.findByIdAndUpdate(evento_id, {
      reseña: {
        calificacion,
        comentario,
        fotos: fotos || [],
        fecha: new Date()
      },
      reseña_publicada: true
    });

    return NextResponse.json(nuevaReseña, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al crear reseña' }, { status: 500 });
  }
}
