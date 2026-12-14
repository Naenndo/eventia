'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export default function ProveedorDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [disponible, setDisponible] = useState(true);
  const planActual = (session?.user as any)?.plan || 'BASICO';
  const comision = planActual === 'BASICO' ? '5%' : '2%';

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetch(`/api/proveedores/${session.user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data && data._id) {
            setDisponible(data.disponible !== false);
          }
        })
        .catch(() => {});
    }
  }, [status, session]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      setLoading(false);
    }
  }, [status, router]);

  if (loading) {
    return <div className="min-h-screen bg-[#FDFBF7] text-[#2C2C2C] flex items-center justify-center">Cargando...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20 relative overflow-x-hidden">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-6 relative z-10 space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-black text-[#2C2C2C] mb-2 break-words">Bienvenido, {session?.user?.name}</h1>
          <p className="text-[#556B2F] font-medium">Panel de Proveedor</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="ig-card p-6 border border-[#E5E1D8] text-center">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Próximo Evento</p>
            <p className="text-lg font-black text-[#2C2C2C]">Sin eventos próximos</p>
          </div>
          <div className="ig-card p-6 border border-[#E5E1D8] text-center">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Ingresos del Mes</p>
            <p className="text-lg font-black text-[#556B2F]">$0 MXN</p>
          </div>
          <div className="ig-card p-6 border border-[#E5E1D8] text-center">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Calificación</p>
            <p className="text-lg font-black text-[#2C2C2C]">⭐ 0.0</p>
            <p className="text-xs text-zinc-500">(0 reseñas)</p>
          </div>
        </div>

        <div className="ig-card p-4 border border-[#E5E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#556B2F]/10 flex items-center justify-center">
              <span className="text-[#556B2F] font-bold text-sm">{planActual}</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#2C2C2C]">Plan {planActual}</p>
              <p className="text-xs text-zinc-500">Comisión: {comision} por evento cerrado</p>
            </div>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${disponible ? 'bg-organic-settledSoft text-organic-settled' : 'bg-organic-cancelledSoft text-organic-cancelled'}`}>
              <span className={`w-2 h-2 rounded-full ${disponible ? 'bg-organic-settled' : 'bg-organic-cancelled'}`}></span>
              {disponible ? 'Servicio Activo' : 'Servicio Inactivo'}
            </div>
          </div>
          <Link href="/proveedor/planes" className="inline-flex items-center min-h-[44px] text-[#556B2F] font-bold text-sm hover:underline">
            Cambiar plan →
          </Link>
        </div>

        <div className="ig-card p-6 border border-[#E5E1D8]">
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">Accesos Rápidos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link href="/agenda" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">📅</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Eventia</p>
            </Link>
            <Link href="/eventos/nuevo" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">➕</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Nuevo Evento</p>
            </Link>
            <Link href="/finanzas" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">💰</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Finanzas</p>
            </Link>
            <Link href="/proveedor/perfil" className="bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#E5E1D8] rounded-xl p-4 text-center transition-all">
              <p className="text-2xl mb-1">👤</p>
              <p className="text-xs font-bold text-[#2C2C2C]">Mi Perfil</p>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
