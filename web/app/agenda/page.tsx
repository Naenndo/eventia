'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Search, Calendar, TrendingUp, Plus } from 'lucide-react';
import { formatMXN, formatDateLocal, formatTime } from '@/lib/utils';
import EventoCard from '@/components/agenda/EventoCard';
import GoogleCalendarView from '@/components/agenda/GoogleCalendarView';

export default function AgendaPage() {
  const [eventos, setEventos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [historicoFilter, setHistoricoFilter] = useState(false);
  const [hideCancelled, setHideCancelled] = useState(false);
  const [viewMode, setViewMode] = useState<'tarjetas' | 'calendario'>('tarjetas');
  const [nextEvent, setNextEvent] = useState<any>(null);

  const fetchEventos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (estadoFilter) params.append('estado', estadoFilter);
      if (historicoFilter) params.append('historico', 'true');

      const res = await fetch(`/api/eventos?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const filteredData = hideCancelled 
          ? data.filter((ev: any) => ev.estado !== 'CANCELADO') 
          : data;
          
        setEventos(filteredData);
        if (!historicoFilter && filteredData.length > 0) {
          setNextEvent(filteredData[0]);
        }
      }
    } catch (error) {
      console.error('Error al cargar eventos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventos();
  }, [estadoFilter, historicoFilter, hideCancelled]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEventos();
  };

  const handleFilterClick = (estado: string, historico: boolean) => {
    setEstadoFilter(estado);
    setHistoricoFilter(historico);
  };

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20 relative overflow-x-hidden">
      <header className="bg-organic-header border-b border-organic-border sticky top-0 z-30 px-4 py-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-organic-olive flex items-center justify-center text-organic-bg">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 3h3l1.5 9.5a3.5 3.5 0 0 0 6.8 1.1l1.2-3.6h-3.2" />
                <path d="M7 3h4" />
                <path d="M4 9v4" />
                <path d="M6 7.5v7" />
              </svg>
            </div>
            <span className="font-editorial text-xl font-bold text-organic-text">Eventia · Agenda</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            <Link
              href="/marketplace"
              className="min-h-[44px] inline-flex items-center justify-center bg-organic-card hover:bg-organic-bg text-organic-text font-bold px-4 py-2.5 rounded-xl text-sm border border-organic-border transition-all"
            >
              Marketplace
            </Link>
            <Link
              href="/finanzas"
              className="min-h-[44px] inline-flex items-center justify-center bg-organic-card hover:bg-organic-bg text-organic-text font-bold px-4 py-2.5 rounded-xl text-sm border border-organic-border transition-all flex items-center gap-2"
            >
              <TrendingUp size={16} strokeWidth={1.75} /> Finanzas
            </Link>
            <Link
              href="/eventos/nuevo"
              className="min-h-[44px] inline-flex items-center justify-center bg-organic-olive hover:bg-organic-oliveHover text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-sm"
            >
              <Plus size={16} strokeWidth={1.75} className="inline mr-1" /> Nuevo Evento
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 relative z-10 space-y-8">
        {/* Próximo evento */}
        <AnimatePresence mode="wait">
          {!historicoFilter && nextEvent && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-organic-card border-l-4 border-l-organic-olive rounded-2xl p-5 sm:p-6 shadow-organic border border-organic-border"
            >
              <div className="flex justify-between items-center gap-3 mb-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-organic-muted flex items-center gap-2">
                  <Calendar size={14} strokeWidth={1.75} /> Próximo Compromiso
                </h2>
                <span className="text-[10px] font-bold bg-organic-olive text-white px-2 py-0.5 rounded-full uppercase tracking-wider">Urgente</span>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-editorial font-bold text-organic-text break-words">{nextEvent.cliente_nombre}</h3>
                  <p className="text-organic-olive text-sm font-medium">{nextEvent.tipo_evento}</p>
                </div>
                <div className="text-left sm:text-right space-y-1">
                  <p className="text-sm font-bold text-organic-text">{formatDateLocal(nextEvent.fecha_evento)}</p>
                  <p className="text-organic-olive font-mono text-sm">{formatTime(nextEvent.hora_inicio)} hrs</p>
                </div>
                <Link 
                  href={`/eventos/${nextEvent._id}`} 
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center bg-organic-text text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-black transition-all"
                >
                  Detalles
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buscador y selector de vista */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-organic-muted">
                <Search size={18} strokeWidth={1.75} />
              </span>
              <input
                type="text"
                placeholder="Buscar por cliente, tipo o folio..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm bg-organic-card border border-organic-border rounded-xl text-organic-text placeholder-organic-muted focus:border-organic-olive focus:outline-none transition-colors"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] bg-white hover:bg-organic-card border border-organic-border px-5 py-3 rounded-xl font-bold text-organic-text transition-all"
            >
              Buscar
            </button>
          </form>

          <div className="flex bg-organic-card border border-organic-border rounded-xl p-1 w-full sm:w-auto">
            <button
              onClick={() => setViewMode('tarjetas')}
              className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                viewMode === 'tarjetas' ? 'bg-white text-organic-text shadow-sm' : 'text-organic-muted hover:text-organic-text'
              }`}
            >
              Tarjetas
            </button>
            <button
              onClick={() => setViewMode('calendario')}
              className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                viewMode === 'calendario' ? 'bg-white text-organic-text shadow-sm' : 'text-organic-muted hover:text-organic-text'
              }`}
            >
              Calendario
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex bg-organic-card border border-organic-border rounded-xl p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleFilterClick(estadoFilter, false)}
              className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                !historicoFilter ? 'bg-organic-olive text-white shadow-sm' : 'text-organic-muted hover:text-organic-text'
              }`}
            >
              Eventos por Venir
            </button>
            <button
              type="button"
              onClick={() => handleFilterClick(estadoFilter, true)}
              className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                historicoFilter ? 'bg-organic-olive text-white shadow-sm' : 'text-organic-muted hover:text-organic-text'
              }`}
            >
              Eventos Vencidos
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {['AGENDADO', 'REPROGRAMADO', 'CANCELADO'].map((estado) => (
              <button
                key={estado}
                type="button"
                onClick={() => handleFilterClick(estadoFilter === estado ? '' : estado, historicoFilter)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  estadoFilter === estado
                    ? estado === 'CANCELADO' ? 'bg-organic-cancelled text-white' : 'bg-organic-text text-white'
                    : 'bg-white text-organic-muted hover:text-organic-text border border-organic-border'
                }`}
              >
                {estado === 'AGENDADO' ? 'Agendados' : estado === 'REPROGRAMADO' ? 'Reprogramados' : 'Cancelados'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setHideCancelled(!hideCancelled)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                hideCancelled ? 'bg-organic-card text-organic-text border border-organic-border' : 'bg-white text-organic-muted hover:text-organic-text border border-organic-border'
              }`}
            >
              {hideCancelled ? 'Mostrar Cancelados' : 'Ocultar Cancelados'}
            </button>
          </div>
        </div>

        {/* Listado */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white border border-organic-border rounded-2xl p-6 animate-pulse">
                <div className="flex justify-between mb-4">
                  <div className="h-4 bg-organic-card rounded w-1/3"></div>
                  <div className="h-6 bg-organic-card rounded-full w-20"></div>
                </div>
                <div className="h-8 bg-organic-card rounded w-3/4 mb-4"></div>
                <div className="space-y-3 mb-6">
                  <div className="h-4 bg-organic-card rounded w-1/2"></div>
                  <div className="h-4 bg-organic-card rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : eventos.length === 0 ? (
          <div className="text-center py-20 bg-white border border-organic-border rounded-2xl">
            <p className="text-organic-muted text-base mb-2">No se encontraron eventos</p>
            <Link href="/eventos/nuevo" className="inline-block mt-2 text-organic-olive font-bold hover:underline">
              Crear tu primer evento ahora →
            </Link>
          </div>
        ) : viewMode === 'tarjetas' ? (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {eventos.map((evento: any, index: number) => (
              <motion.div
                key={evento._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <EventoCard evento={evento} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <GoogleCalendarView eventos={eventos} />
        )}
      </div>
    </main>
  );
}
