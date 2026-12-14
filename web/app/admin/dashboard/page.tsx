'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { Users, UserCheck, UserX, DollarSign, TrendingUp, Calendar, Star, ShieldCheck, Crown, Zap, Clock, AlertTriangle } from 'lucide-react';

interface Stats {
  usuarios: { total: number; admins: number; proveedores: number; clientes: number };
  planes: { BASICO: number; ESENCIAL: number; PRO: number };
  proveedoresActivos: number;
  proveedoresInactivos: number;
  ingresos: { suscripciones: number; comisiones: number; total: number };
  eventos: { total: number; esteMes: number; completados: number; cancelados: number };
  resenas: { total: number; verificadas: number };
  proveedores: Array<{
    _id: string;
    nombre: string;
    nombre_negocio: string;
    giro: string;
    plan: string;
    disponible: boolean;
    aprobado: boolean;
    verificado: boolean;
    calificacion: number;
    reseñas: number;
    ciudad: string;
    fecha_registro: string;
    suscripcion: {
      plan: string;
      fecha_inicio: string;
      fecha_fin: string;
      estado: string;
      monto: number;
    } | null;
  }>;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      const rol = (session?.user as any)?.rol;
      if (rol !== 'admin') {
        router.push('/agenda');
      } else {
        fetchStats();
      }
    }
  }, [status, session, router]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      } else {
        setError(data.error || 'Error al cargar estadísticas');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#FDFBF7] text-[#2C2C2C] flex items-center justify-center">Cargando panel de administración...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-[#FDFBF7] text-[#8C3B3B] flex items-center justify-center">{error}</div>;
  }

  if (!stats) return null;

  const planColor = (plan: string) => {
    if (plan === 'PRO') return 'bg-organic-olive text-white';
    if (plan === 'ESENCIAL') return 'bg-organic-rescheduled text-white';
    return 'bg-organic-card text-organic-muted border border-organic-border';
  };

  const estadoColor = (estado: string | null) => {
    if (!estado) return 'text-organic-muted';
    if (estado === 'activa') return 'text-organic-settled';
    if (estado === 'expirada') return 'text-organic-cancelled';
    return 'text-organic-rescheduled';
  };

  const fechaVencimiento = (fecha: string | null) => {
    if (!fecha) return 'Sin suscripción';
    const d = new Date(fecha);
    const now = new Date();
    const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `Vencida hace ${Math.abs(diff)} días`;
    if (diff === 0) return 'Vence hoy';
    if (diff <= 7) return `Vence en ${diff} días`;
    return d.toLocaleDateString('es-MX');
  };

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20 relative overflow-x-hidden">
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-6 relative z-10 space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-black text-[#2C2C2C] mb-2">Panel de Administración</h1>
          <p className="text-[#556B2F] font-medium">Gestión y métricas de la plataforma Eventia</p>
        </div>

        {/* Usuarios */}
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Usuarios</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <Users size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.usuarios.total}</p>
              <p className="text-xs text-zinc-500">Total usuarios</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <ShieldCheck size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.usuarios.admins}</p>
              <p className="text-xs text-zinc-500">Admins</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <BriefcaseIcon size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.usuarios.proveedores}</p>
              <p className="text-xs text-zinc-500">Proveedores</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <UserCircleIcon size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.usuarios.clientes}</p>
              <p className="text-xs text-zinc-500">Clientes</p>
            </div>
          </div>
        </div>

        {/* Proveedores por plan */}
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Proveedores por Plan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Básico (5%)</p>
              <p className="text-3xl font-black text-[#2C2C2C] tabular-nums">{stats.planes.BASICO}</p>
              <p className="text-xs text-zinc-500">proveedores</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Esencial (2%)</p>
              <p className="text-3xl font-black text-organic-rescheduled tabular-nums">{stats.planes.ESENCIAL}</p>
              <p className="text-xs text-zinc-500">proveedores</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Pro (2%)</p>
              <p className="text-3xl font-black text-organic-olive tabular-nums">{stats.planes.PRO}</p>
              <p className="text-xs text-zinc-500">proveedores</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-organic-muted">
            <span>Activos: <strong className="text-organic-settled">{stats.proveedoresActivos}</strong></span>
            <span>Inactivos: <strong className="text-organic-cancelled">{stats.proveedoresInactivos}</strong></span>
          </div>
        </div>

        {/* Ingresos */}
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Ingresos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <DollarSign size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#556B2F] tabular-nums">${stats.ingresos.suscripciones.toLocaleString('es-MX')}</p>
              <p className="text-xs text-zinc-500">Suscripciones</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <TrendingUp size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#556B2F] tabular-nums">${stats.ingresos.comisiones.toLocaleString('es-MX')}</p>
              <p className="text-xs text-zinc-500">Comisiones</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <Crown size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-organic-olive tabular-nums">${stats.ingresos.total.toLocaleString('es-MX')}</p>
              <p className="text-xs text-zinc-500">Total</p>
            </div>
          </div>
        </div>

        {/* Eventos */}
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Eventos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <Calendar size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.eventos.total}</p>
              <p className="text-xs text-zinc-500">Total</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <Calendar size={20} strokeWidth={1.75} className="text-organic-olive mx-auto mb-2" />
              <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.eventos.esteMes}</p>
              <p className="text-xs text-zinc-500">Este mes</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <CheckIcon size={20} strokeWidth={1.75} className="text-organic-settled mx-auto mb-2" />
              <p className="text-2xl font-black text-organic-settled tabular-nums">{stats.eventos.completados}</p>
              <p className="text-xs text-zinc-500">Completados</p>
            </div>
            <div className="ig-card p-5 border border-[#E5E1D8] text-center">
              <AlertTriangle size={20} strokeWidth={1.75} className="text-organic-cancelled mx-auto mb-2" />
              <p className="text-2xl font-black text-organic-cancelled tabular-nums">{stats.eventos.cancelados}</p>
              <p className="text-xs text-zinc-500">Cancelados</p>
            </div>
          </div>
        </div>

        {/* Reseñas */}
        <div className="ig-card p-5 border border-[#E5E1D8] text-center">
          <Star size={20} strokeWidth={1.75} className="text-organic-rescheduled mx-auto mb-2" />
          <p className="text-2xl font-black text-[#2C2C2C] tabular-nums">{stats.resenas.total}</p>
          <p className="text-xs text-zinc-500">Reseñas totales ({stats.resenas.verificadas} verificadas)</p>
        </div>

        {/* Tabla de proveedores */}
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Proveedores y Vigencia de Planes</h2>
          <div className="bg-white border border-organic-border rounded-2xl shadow-organic overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead>
                  <tr className="border-b border-organic-border bg-organic-card">
                    <th className="text-left py-3 px-4 text-organic-muted font-semibold">Proveedor</th>
                    <th className="text-left py-3 px-4 text-organic-muted font-semibold">Giro</th>
                    <th className="text-center py-3 px-4 text-organic-muted font-semibold">Plan</th>
                    <th className="text-center py-3 px-4 text-organic-muted font-semibold">Estado</th>
                    <th className="text-center py-3 px-4 text-organic-muted font-semibold">Verificado</th>
                    <th className="text-center py-3 px-4 text-organic-muted font-semibold">Calif.</th>
                    <th className="text-left py-3 px-4 text-organic-muted font-semibold">Vigencia</th>
                    <th className="text-center py-3 px-4 text-organic-muted font-semibold">Suscripción</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.proveedores.map((prov) => (
                    <tr key={prov._id} className="border-b border-organic-border/50 hover:bg-organic-bg/50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-organic-text">{prov.nombre_negocio || prov.nombre}</p>
                        <p className="text-xs text-organic-muted">{prov.ciudad || 'Sin ciudad'}</p>
                      </td>
                      <td className="py-3 px-4 text-organic-muted capitalize">{prov.giro}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${planColor(prov.plan)}`}>
                          {prov.plan}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`text-xs font-bold ${prov.disponible ? 'text-organic-settled' : 'text-organic-cancelled'}`}>
                          {prov.disponible ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={async () => {
                            const res = await fetch(`/api/admin/proveedores/${prov._id}/verificar`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ verificado: !prov.verificado })
                            });
                            if (res.ok) fetchStats();
                          }}
                          className={`text-xs font-bold px-2 py-1 rounded-full transition-colors ${
                            prov.verificado
                              ? 'bg-organic-settledSoft text-organic-settled hover:bg-organic-cancelledSoft hover:text-organic-cancelled'
                              : 'bg-organic-card text-organic-muted border border-organic-border hover:bg-organic-settledSoft hover:text-organic-settled'
                          }`}
                        >
                          {prov.verificado ? '✓ Verificado' : 'Verificar'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-center tabular-nums">
                        {prov.calificacion ? prov.calificacion.toFixed(1) : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs ${estadoColor(prov.suscripcion?.estado || null)}`}>
                          {fechaVencimiento(prov.suscripcion?.fecha_fin || null)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {prov.suscripcion ? (
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${prov.suscripcion.estado === 'activa' ? 'bg-organic-settledSoft text-organic-settled' : 'bg-organic-cancelledSoft text-organic-cancelled'}`}>
                            {prov.suscripcion.estado}
                          </span>
                        ) : (
                          <span className="text-xs text-organic-muted">Sin suscripción</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {stats.proveedores.length === 0 && (
              <div className="text-center py-8 text-organic-muted">No hay proveedores registrados</div>
            )}
          </div>
        </div>

        {/* Proveedores pendientes de aprobación */}
        {stats.proveedores.filter(p => !p.aprobado).length > 0 && (
          <div className="ig-card p-6 border border-organic-rescheduled/30 bg-organic-rescheduledSoft/30">
            <h2 className="text-sm font-black uppercase tracking-widest text-organic-rescheduled mb-4">
              Proveedores Pendientes de Aprobación ({stats.proveedores.filter(p => !p.aprobado).length})
            </h2>
            <div className="space-y-3">
              {stats.proveedores.filter(p => !p.aprobado).map((prov) => (
                <div key={prov._id} className="flex items-center justify-between gap-3 bg-white border border-organic-border rounded-xl p-4">
                  <div>
                    <p className="font-bold text-organic-text">{prov.nombre_negocio || prov.nombre}</p>
                    <p className="text-xs text-organic-muted">{prov.giro} · {prov.ciudad || 'Sin ciudad'}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        const res = await fetch(`/api/admin/proveedores/${prov._id}/aprobar`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ aprobado: true })
                        });
                        if (res.ok) fetchStats();
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-organic-settled text-white hover:bg-organic-settled/80 transition-colors"
                    >
                      Aprobar
                    </button>
                    <button
                      onClick={async () => {
                        const res = await fetch(`/api/admin/proveedores/${prov._id}/aprobar`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ aprobado: false })
                        });
                        if (res.ok) fetchStats();
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-organic-cancelled text-white hover:bg-organic-cancelled/80 transition-colors"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accesos rápidos */}
        <div className="ig-card p-6 border border-[#E5E1D8]">
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Gestión</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link href="/admin/usuarios" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">👥</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Usuarios</p>
            </Link>
            <Link href="/agenda" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">📅</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Agenda</p>
            </Link>
            <Link href="/finanzas" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">💰</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Finanzas</p>
            </Link>
            <Link href="/cotizador" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">🤖</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Cotizador</p>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

// Iconos auxiliares
function BriefcaseIcon(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>; }
function UserCircleIcon(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M5.52 19c.64-2.2 1.84-3 3.22-3h6.52c1.38 0 2.58.8 3.22 3"/><circle cx="12" cy="10" r="3"/><circle cx="12" cy="12" r="10"/></svg>; }
function CheckIcon(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>; }
