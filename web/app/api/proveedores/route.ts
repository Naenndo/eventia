import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Usuario from '@/Models/Usuario';

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const giro = searchParams.get('giro');
    const ciudad = searchParams.get('ciudad');
    const search = searchParams.get('search');

    let filter: any = { rol: 'proveedor', disponible: true, aprobado: true };

    if (giro && giro !== 'Todos') {
      filter.giro = giro;
    }
    if (ciudad && ciudad !== 'Todas') {
      filter['ubicacion.ciudad'] = ciudad;
    }
    if (search) {
      filter.$or = [
        { nombre_negocio: { $regex: search, $options: 'i' } },
        { descripcion: { $regex: search, $options: 'i' } },
        { giro: { $regex: search, $options: 'i' } }
      ];
    }

    const proveedores = await Usuario.find(filter)
      .select('nombre nombre_negocio giro descripcion foto_perfil fotos_portafolio precio_desde precio_hasta ubicacion calificacion_promedio total_reseñas verificado disponible plan destacadoEnBusqueda')
      .sort({ calificacion_promedio: -1, total_reseñas: -1 });

    // Ordenar: destacados primero
    const sorted = proveedores.sort((a: any, b: any) => {
      if (a.destacadoEnBusqueda && !b.destacadoEnBusqueda) return -1;
      if (!a.destacadoEnBusqueda && b.destacadoEnBusqueda) return 1;
      return 0;
    });

    return NextResponse.json(sorted);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener proveedores' }, { status: 500 });
  }
}
