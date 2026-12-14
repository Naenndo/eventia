'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Calendar, Users } from 'lucide-react';
import Link from 'next/link';
import { formatMXN } from '@/lib/utils';

export default function FinanzasPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/finanzas')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-organic-bg text-organic-text flex items-center justify-center">Cargando...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20">
      <header className="bg-organic-header border-b border-organic-border sticky top-0 z-30 px-4 py-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-organic-olive flex items-center justify-center text-organic-bg">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 3h3l1.5 9.5a3.5 3.5 0 0 0 6.8 1.1l1.2-3.6h-3.2" />
                <path d="M7 3h4" />
                <path d="M4 9v4" />
                <path d="M6 7.5v7" />
              </svg>
            </div>
            <span className="font-editorial text-xl font-bold text-organic-text">Eventia · Finanzas</span>
          </div>
          <Link href="/agenda" className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center bg-organic-card hover:bg-organic-bg text-organic-text font-bold px-4 py-2.5 rounded-xl text-sm border border-organic-border transition-all">
            ← Volver a Agenda
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-editorial font-bold text-organic-text mb-2">Panel de Finanzas</h1>
          <p className="text-organic-muted font-medium">Resumen de ingresos y saldos</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-organic-border rounded-2xl p-5 sm:p-6 text-center shadow-organic">
            <div className="w-10 h-10 rounded-xl bg-organic-oliveSoft flex items-center justify-center mx-auto mb-3">
              <DollarSign size={20} strokeWidth={1.75} className="text-organic-olive" />
            </div>
            <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Mes Actual</p>
            <p className="text-xl sm:text-2xl font-bold text-organic-text tabular-nums break-words">{formatMXN(data?.totalMesActual)}</p>
          </div>
          <div className="bg-white border border-organic-border rounded-2xl p-5 sm:p-6 text-center shadow-organic">
            <div className="w-10 h-10 rounded-xl bg-organic-oliveSoft flex items-center justify-center mx-auto mb-3">
              <TrendingUp size={20} strokeWidth={1.75} className="text-organic-olive" />
            </div>
            <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Últimos 3 Meses</p>
            <p className="text-xl sm:text-2xl font-bold text-organic-text tabular-nums break-words">{formatMXN(data?.total3Meses)}</p>
          </div>
          <div className="bg-white border border-organic-border rounded-2xl p-5 sm:p-6 text-center shadow-organic">
            <div className="w-10 h-10 rounded-xl bg-organic-oliveSoft flex items-center justify-center mx-auto mb-3">
              <Calendar size={20} strokeWidth={1.75} className="text-organic-olive" />
            </div>
            <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Este Año</p>
            <p className="text-xl sm:text-2xl font-bold text-organic-text tabular-nums break-words">{formatMXN(data?.totalAnio)}</p>
          </div>
          <div className="bg-white border border-organic-border rounded-2xl p-5 sm:p-6 text-center shadow-organic">
            <div className="w-10 h-10 rounded-xl bg-organic-oliveSoft flex items-center justify-center mx-auto mb-3">
              <Users size={20} strokeWidth={1.75} className="text-organic-olive" />
            </div>
            <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Total Eventos</p>
            <p className="text-xl sm:text-2xl font-bold text-organic-text tabular-nums break-words">{data?.eventosCount || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-organic-border rounded-2xl p-5 sm:p-6 shadow-organic">
            <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Saldo Obtenido</p>
            <p className="text-2xl sm:text-3xl font-bold text-organic-settled tabular-nums break-words">{formatMXN(data?.saldoObtenido)}</p>
          </div>
          <div className="bg-white border border-organic-border rounded-2xl p-5 sm:p-6 shadow-organic">
            <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Saldo Pendiente</p>
            <p className="text-2xl sm:text-3xl font-bold text-organic-cancelled tabular-nums break-words">{formatMXN(data?.saldoPendiente)}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
