import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Usuario from '@/Models/Usuario';
import Evento from '@/Models/Evento';
import Suscripcion from '@/Models/Suscripcion';
import Reseña from '@/Models/Reseña';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const rol = (session.user as any)?.rol;
  if (rol !== 'admin') {
    return NextResponse.json({ error: 'Solo administradores' }, { status: 403 });
  }

  try {
    await connectDB();

    // Conteo de usuarios por rol
    const totalAdmins = await Usuario.countDocuments({ rol: 'admin' });
    const totalProveedores = await Usuario.countDocuments({ rol: 'proveedor' });
    const totalClientes = await Usuario.countDocuments({ rol: 'cliente' });
    const totalUsuarios = totalAdmins + totalProveedores + totalClientes;

    // Usuarios por plan (solo proveedores)
    const proveedoresPorPlan = await Usuario.aggregate([
      { $match: { rol: 'proveedor' } },
      { $group: { _id: '$plan', count: { $sum: 1 } } }
    ]);
    const planCounts: Record<string, number> = { BASICO: 0, ESENCIAL: 0, PRO: 0 };
    proveedoresPorPlan.forEach((p: any) => {
      planCounts[p._id] = p.count;
    });

    // Proveedores activos vs inactivos
    const proveedoresActivos = await Usuario.countDocuments({ rol: 'proveedor', disponible: true });
    const proveedoresInactivos = await Usuario.countDocuments({ rol: 'proveedor', disponible: false });

    // Ingresos por suscripciones (activas)
    const suscripcionesActivas = await Suscripcion.find({ estado: 'activa' });
    const ingresoSuscripciones = suscripcionesActivas.reduce((sum: number, s: any) => sum + (s.monto || 0), 0);

    // Comisiones (de eventos)
    const eventos = await Evento.find({});
    const comisionTotal = eventos.reduce((sum: number, e: any) => sum + (e.comision_plataforma || 0), 0);
    const eventosEsteMes = eventos.filter((e: any) => {
      const fecha = new Date(e.fecha_evento);
      const now = new Date();
      return fecha.getMonth() === now.getMonth() && fecha.getFullYear() === now.getFullYear();
    }).length;

    // Total de eventos
    const totalEventos = eventos.length;
    const eventosCompletados = eventos.filter((e: any) => e.estado_contratacion === 'completado').length;
    const eventosCancelados = eventos.filter((e: any) => e.estado === 'CANCELADO').length;

    // Reseñas
    const totalResenas = await Reseña.countDocuments();
    const resenasVerificadas = await Reseña.countDocuments({ verificada: true });

    // Lista de proveedores con info de plan y vigencia
    const suscripcionesPorProveedor = await Suscripcion.find({}).sort({ fecha_fin: -1 });
    const suscripcionMap: Record<string, any> = {};
    suscripcionesPorProveedor.forEach((s: any) => {
      const key = s.proveedor_id.toString();
      if (!suscripcionMap[key]) {
        suscripcionMap[key] = s;
      }
    });

    const proveedores = await Usuario.find({ rol: 'proveedor' })
      .select('nombre nombre_negocio giro plan disponible aprobado verificado fecha_registro calificacion_promedio total_reseñas ubicacion')
      .sort({ fecha_registro: -1 });

    const proveedoresConVigencia = proveedores.map((p: any) => {
      const sus = suscripcionMap[p._id.toString()];
      return {
        _id: p._id,
        nombre: p.nombre,
        nombre_negocio: p.nombre_negocio,
        giro: p.giro,
        plan: p.plan,
        disponible: p.disponible,
        aprobado: p.aprobado !== false,
        verificado: p.verificado || false,
        calificacion: p.calificacion_promedio,
        reseñas: p.total_reseñas,
        ciudad: p.ubicacion?.ciudad || '',
        fecha_registro: p.fecha_registro,
        suscripcion: sus ? {
          plan: sus.plan,
          fecha_inicio: sus.fecha_inicio,
          fecha_fin: sus.fecha_fin,
          estado: sus.estado,
          monto: sus.monto,
        } : null,
      };
    });

    // Ingresos totales
    const ingresoTotal = ingresoSuscripciones + comisionTotal;

    return NextResponse.json({
      usuarios: {
        total: totalUsuarios,
        admins: totalAdmins,
        proveedores: totalProveedores,
        clientes: totalClientes,
      },
      planes: planCounts,
      proveedoresActivos,
      proveedoresInactivos,
      ingresos: {
        suscripciones: ingresoSuscripciones,
        comisiones: comisionTotal,
        total: ingresoTotal,
      },
      eventos: {
        total: totalEventos,
        esteMes: eventosEsteMes,
        completados: eventosCompletados,
        cancelados: eventosCancelados,
      },
      resenas: {
        total: totalResenas,
        verificadas: resenasVerificadas,
      },
      proveedores: proveedoresConVigencia,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al obtener estadísticas' }, { status: 500 });
  }
}
