'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Star, Grid3X3, Map } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Header from '@/components/layout/Header';

const giros = ['Todos', 'musico', 'comida', 'decoracion', 'fotografia', 'video', 'animacion', 'flores', 'pastel', 'transporte'];
const giroLabels: Record<string, string> = {
  'Todos': 'Todos',
  'musico': 'Música en vivo',
  'comida': 'Banquetes',
  'decoracion': 'Decoración',
  'fotografia': 'Fotografía',
  'video': 'Video',
  'animacion': 'Animación',
  'flores': 'Floristería',
  'pastel': 'Pastelería',
  'transporte': 'Transporte'
};
const ciudades = ['Todas', 'Culiacán', 'Mazatlán', 'Los Mochis'];

export default function MarketplacePage() {
  const [search, setSearch] = useState('');
  const [giroFilter, setGiroFilter] = useState('Todos');
  const [ciudadFilter, setCiudadFilter] = useState('Todas');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [proveedores, setProveedores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProveedores();
  }, [giroFilter, ciudadFilter, search]);

  const fetchProveedores = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (giroFilter !== 'Todos') params.append('giro', giroFilter);
      if (ciudadFilter !== 'Todas') params.append('ciudad', ciudadFilter);
      if (search) params.append('search', search);

      const res = await fetch(`/api/proveedores?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setProveedores(data);
      }
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text">
      <Header />
      {/* Hero + Search */}
      <section className="bg-organic-header px-4 py-12 sm:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-editorial font-bold text-organic-text mb-3">
            Encuentra el proveedor perfecto para tu evento
          </h1>
          <p className="text-organic-muted text-lg mb-8">
            Música, fotografía, banquetes, decoración y más en un solo lugar
          </p>

          {/* Search Bar */}
          <div className="bg-white rounded-2xl shadow-organic border border-organic-border p-2 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-3 sm:py-2">
              <Search size={18} strokeWidth={1.75} className="text-organic-muted" />
              <input
                type="text"
                placeholder="Giro o servicio..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm text-organic-text placeholder-organic-muted"
              />
            </div>
            <div className="flex items-center gap-2 px-3 py-3 sm:py-2 border-t sm:border-t-0 sm:border-l border-organic-border">
              <MapPin size={18} strokeWidth={1.75} className="text-organic-muted" />
              <select
                value={ciudadFilter}
                onChange={(e) => setCiudadFilter(e.target.value)}
                className="bg-transparent outline-none text-sm text-organic-text"
              >
                {ciudades.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 py-3 sm:py-2 border-t sm:border-t-0 sm:border-l border-organic-border">
              <input
                type="date"
                className="bg-transparent outline-none text-sm text-organic-text"
              />
            </div>
            <Button variant="primary" size="md" className="sm:w-auto">
              Buscar
            </Button>
          </div>
        </div>
      </section>

      {/* Filters + View Toggle */}
      <section className="max-w-7xl mx-auto px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-3 sm:gap-4 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {giros.map((g) => (
              <button
                key={g}
                onClick={() => setGiroFilter(g)}
                className={`px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  giroFilter === g
                    ? 'bg-organic-olive text-white'
                    : 'bg-white text-organic-muted border border-organic-border hover:text-organic-text'
                }`}
              >
                {giroLabels[g] || g}
              </button>
            ))}
          </div>
          <div className="flex bg-organic-card border border-organic-border rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
            >
              <Grid3X3 size={18} strokeWidth={1.75} className="text-organic-text" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-all ${viewMode === 'map' ? 'bg-white shadow-sm' : ''}`}
            >
              <Map size={18} strokeWidth={1.75} className="text-organic-text" />
            </button>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-sm text-organic-muted mb-4">
          {loading ? 'Cargando...' : `${proveedores.length} proveedores encontrados`}
        </p>

        {/* Grid View */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {proveedores.map((proveedor, index) => (
              <motion.div
                key={proveedor._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  <div className="aspect-[16/10] bg-organic-card relative">
                    <img
                      src={proveedor.foto_perfil || '/logo.svg'}
                      alt={proveedor.nombre_negocio}
                      className="w-full h-full object-cover"
                    />
                    {proveedor.verificado && (
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
                        <Badge variant="success">Verificado</Badge>
                      </div>
                    )}
                    {proveedor.destacadoEnBusqueda && (
                      <div className="absolute top-3 left-3 bg-organic-olive/90 backdrop-blur-sm px-2 py-1 rounded-full">
                        <Badge variant="gold">Destacado</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-organic-text text-lg leading-tight">{proveedor.nombre_negocio}</h3>
                        <p className="text-sm text-organic-muted">{proveedor.giro} · {proveedor.ubicacion?.ciudad}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mb-3">
                      <Star size={14} strokeWidth={1.75} className="text-[#C69214] fill-[#C69214]" />
                      <span className="text-sm font-semibold text-organic-text">{proveedor.calificacion_promedio}</span>
                      <span className="text-sm text-organic-muted">({proveedor.total_reseñas} reseñas)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-organic-muted">
                        Desde <span className="font-bold text-organic-text tabular-nums">${(proveedor.precio_desde || 0).toLocaleString('es-MX')} MXN</span>
                      </p>
                      <Link href={`/proveedor/${proveedor._id}`}>
                        <Button variant="outline" size="sm">
                          Ver perfil
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Map View */}
        {viewMode === 'map' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4 max-h-[400px] lg:max-h-[600px] overflow-y-auto">
              {proveedores.map((proveedor) => (
                <Card key={proveedor._id} className="p-4 flex gap-4 cursor-pointer hover:shadow-md transition-shadow">
                  <img src={proveedor.foto_perfil || '/logo.svg'} alt={proveedor.nombre_negocio} className="w-20 h-20 rounded-xl object-cover" />
                  <div className="flex-1">
                    <h3 className="font-bold text-organic-text">{proveedor.nombre_negocio}</h3>
                    <p className="text-sm text-organic-muted">{proveedor.giro} · {proveedor.ubicacion?.ciudad}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={12} strokeWidth={1.75} className="text-[#C69214] fill-[#C69214]" />
                      <span className="text-xs font-semibold">{proveedor.calificacion_promedio}</span>
                    </div>
                    <p className="text-sm font-bold text-organic-text mt-1 tabular-nums">
                      Desde ${(proveedor.precio_desde || 0).toLocaleString('es-MX')}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
            <div className="bg-organic-card rounded-2xl border border-organic-border h-[400px] lg:h-[600px] flex items-center justify-center">
              <p className="text-organic-muted text-sm">Mapa interactivo (Google Maps)</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
