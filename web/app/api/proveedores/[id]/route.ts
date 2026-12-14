import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Usuario from '@/Models/Usuario';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    const esPropietario = session?.user?.id === params.id;

    // Excluir campos sensibles si no es el propietario
    const camposExcluidos = esPropietario
      ? '-password_hash'
      : '-password_hash -telefono -email';

    const proveedor = await Usuario.findById(params.id).select(camposExcluidos);

    if (!proveedor || proveedor.rol !== 'proveedor') {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    return NextResponse.json(proveedor);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener proveedor' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  // Solo el propio proveedor o admin puede editar
  if (session.user.id !== params.id && (session.user as any)?.rol !== 'admin') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
  }

  try {
    await connectDB();

    const proveedor = await Usuario.findById(params.id);
    if (!proveedor || proveedor.rol !== 'proveedor') {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    const body = await request.json();

    // Campos actualizables
    const camposActualizables = [
      'nombre_negocio', 'giro', 'descripcion', 'telefono',
      'precio_desde', 'precio_hasta', 'foto_perfil',
      'fotos_portafolio', 'videos', 'disponible'
    ];

    for (const campo of camposActualizables) {
      if (body[campo] !== undefined) {
        (proveedor as any)[campo] = body[campo];
      }
    }

    // Ubicación (objeto anidado)
    if (body.ciudad !== undefined) {
      proveedor.ubicacion = proveedor.ubicacion || {};
      proveedor.ubicacion.ciudad = body.ciudad;
    }
    if (body.estado !== undefined) {
      proveedor.ubicacion = proveedor.ubicacion || {};
      proveedor.ubicacion.estado = body.estado;
    }

    // También actualizar nombre si se envía
    if (body.nombre !== undefined) {
      proveedor.nombre = body.nombre;
    }

    await proveedor.save();

    return NextResponse.json({
      success: true,
      message: 'Perfil actualizado correctamente',
      proveedor: {
        _id: proveedor._id,
        nombre: proveedor.nombre,
        nombre_negocio: proveedor.nombre_negocio,
        giro: proveedor.giro,
        descripcion: proveedor.descripcion,
        telefono: proveedor.telefono,
        ubicacion: proveedor.ubicacion,
        precio_desde: proveedor.precio_desde,
        precio_hasta: proveedor.precio_hasta,
        foto_perfil: proveedor.foto_perfil,
        fotos_portafolio: proveedor.fotos_portafolio,
        videos: proveedor.videos,
        disponible: proveedor.disponible,
        plan: proveedor.plan,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al actualizar perfil' }, { status: 500 });
  }
}
