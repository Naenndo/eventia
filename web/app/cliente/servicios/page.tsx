'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export default function ClienteServicios() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [servicios, setServicios] = useState<any[]>([]);
  const [filtro, setFiltro] = useState('todos');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchServicios();
    }
  }, [status, router]);

  const fetchServicios = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/eventos');
      const data = await res.json();
      if (Array.isArray(data)) {
        setServicios(data);
      }
    } catch (error) {
      console.error('Error al cargar servicios:', error);
    } finally {
      setLoading(false);
    }
  };

  const serviciosFiltrados = servicios.filter((s) => {
    if (filtro === 'todos') return true;
    if (filtro === 'pendientes') return s.estado === 'AGENDADO' && s.saldo_liquidar > 0;
    if (filtro === 'confirmados') return s.estado === 'AGENDADO' && s.saldo_liquidar === 0;
    if (filtro === 'completados') return s.estado === 'COMPLETADO';
    if (filtro === 'cancelados') return s.estado === 'CANCELADO';
    return true;
  });

  if (loading) {
    return <div className="min-h-screen bg-[#FDFBF7] text-[#2C2C2C] flex items-center justify-center">Cargando...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20 relative overflow-x-hidden">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-6 relative z-10 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-black break-words text-[#2C2C2C] mb-2">Bienvenido, {session?.user?.name}</h1>
          <p className="text-[#556B2F] font-medium">Mis Servicios Contratados</p>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['todos', 'pendientes', 'confirmados', 'completados', 'cancelados'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFiltro(f)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                filtro === f ? 'bg-[#2C2C2C] text-white' : 'bg-white text-zinc-500 hover:text-[#2C2C2C] border border-[#E5E1D8]'
              }`}
            >
              {f === 'todos' ? 'Todos' : f === 'pendientes' ? 'Pendientes' : f === 'confirmados' ? 'Confirmados' : f === 'completados' ? 'Completados' : 'Cancelados'}
            </button>
          ))}
        </div>

        {/* Lista de servicios */}
        {serviciosFiltrados.length === 0 ? (
          <div className="text-center py-20 ig-card">
            <p className="text-zinc-400 text-base mb-2">No tienes servicios contratados</p>
            <Link href="/cotizador" className="inline-block mt-2 text-[#556B2F] font-bold hover:underline">
              Buscar proveedores →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {serviciosFiltrados.map((servicio: any) => (
              <div key={servicio._id} className="ig-card p-5 border border-[#E5E1D8] rounded-2xl">
                <div className="flex justify-between items-start gap-3 mb-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-black text-[#2C2C2C] break-words">{servicio.cliente_nombre}</h3>
                    <p className="text-sm text-[#556B2F] font-medium break-words">{servicio.tipo_evento}</p>
                  </div>
                  <span className={`flex-shrink-0 text-xs font-bold px-2 py-1 rounded-full ${
                    servicio.estado === 'CANCELADO' ? 'bg-red-50 text-red-600' :
                    servicio.saldo_liquidar <= 0 ? 'bg-emerald-50 text-emerald-700' :
                    'bg-amber-50 text-amber-700'
                  }`}>
                    {servicio.estado === 'CANCELADO' ? 'Cancelado' : servicio.saldo_liquidar <= 0 ? 'Completado' : 'Pendiente'}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-[#2C2C2C]/70">
                  <p>📅 {new Date(servicio.fecha_evento).toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p>🕐 {servicio.hora_inicio} - {servicio.hora_fin}</p>
                  <p>📍 {servicio.lugar_url || 'Sin ubicación'}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E5E1D8] flex flex-wrap gap-3 justify-between items-center">
                  <div>
                    <p className="text-xs text-zinc-500">Total</p>
                    <p className="text-lg font-black text-[#2C2C2C]">
                      ${servicio.nuevo_precio_total?.toLocaleString('es-MX') || '0'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/eventos/${servicio._id}`} className="inline-flex items-center min-h-[44px] text-[#556B2F] font-bold text-sm hover:underline">
                      Ver detalles →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
