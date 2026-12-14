'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Camera, MapPin, Grid3X3, Play, Plus, X, Check, ChevronRight, ChevronLeft, Lock, Upload } from 'lucide-react';
import Header from '@/components/layout/Header';
import ImageUpload from '@/components/ui/ImageUpload';
import { PLAN_CONFIG } from '@/lib/plans';

export default function CrearPerfilPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [paso, setPaso] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [planSeleccionado, setPlanSeleccionado] = useState('BASICO');

  const [formData, setFormData] = useState({
    nombre_negocio: '',
    giro: 'musico',
    descripcion: '',
    ciudad: '',
    estado: '',
    telefono: '',
    precio_desde: '',
    precio_hasta: '',
    foto_perfil: '',
    fotos_portafolio: [] as string[],
    videos: [] as string[]
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      // Pre-fill name from session
      setFormData(prev => ({
        ...prev,
        nombre_negocio: session?.user?.name || ''
      }));
    }
  }, [status, session, router]);

  const giroLabels: Record<string, string> = {
    musico: 'Músico', comida: 'Banquetes', decoracion: 'Decoración',
    fotografia: 'Fotografía', video: 'Video', animacion: 'Animación',
    flores: 'Floristería', pastel: 'Pastelería', transporte: 'Transporte', otro: 'Otro'
  };

  // Validación paso 1
  const paso1Valido = formData.nombre_negocio.trim().length > 0 &&
    formData.giro.length > 0 &&
    formData.ciudad.trim().length > 0 &&
    formData.precio_desde.length > 0;

  // Validación paso 2
  const paso2Valido = formData.foto_perfil.length > 0;

  const handleSiguiente = () => {
    setError('');
    if (paso === 1 && !paso1Valido) {
      setError('Completa todos los campos requeridos');
      return;
    }
    if (paso === 2 && !paso2Valido) {
      setError('Debes subir al menos una foto de perfil');
      return;
    }
    setPaso(p => Math.min(p + 1, 3));
  };

  const handleAnterior = () => {
    setError('');
    setPaso(p => Math.max(p - 1, 1));
  };

  const handleCrearPerfil = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/proveedores/${session?.user?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_negocio: formData.nombre_negocio,
          giro: formData.giro,
          descripcion: formData.descripcion,
          ciudad: formData.ciudad,
          estado: formData.estado,
          telefono: formData.telefono,
          precio_desde: formData.precio_desde ? parseFloat(formData.precio_desde) : 0,
          precio_hasta: formData.precio_hasta ? parseFloat(formData.precio_hasta) : 0,
          foto_perfil: formData.foto_perfil,
          fotos_portafolio: formData.fotos_portafolio,
          videos: formData.videos,
          disponible: false,
          plan: planSeleccionado,
        })
      });
      const data = await res.json();
      if (res.ok) {
        router.push('/proveedor/perfil');
      } else {
        setError(data.error || 'Error al crear el perfil');
      }
    } catch {
      setError('Error de conexión al crear el perfil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-organic-bg text-organic-text flex items-center justify-center">Cargando...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-6 sm:px-8">
        {/* Progress indicator */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((num) => (
            <div key={num} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                paso >= num ? 'bg-organic-olive text-white' : 'bg-organic-card text-organic-muted border border-organic-border'
              }`}>
                {paso > num ? <Check size={16} strokeWidth={1.75} /> : num}
              </div>
              {num < 3 && (
                <div className={`flex-1 h-1 rounded-full transition-all ${paso > num ? 'bg-organic-olive' : 'bg-organic-border'}`}></div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-editorial font-bold text-organic-text">
            {paso === 1 && 'Datos de tu Negocio'}
            {paso === 2 && 'Fotos y Videos'}
            {paso === 3 && 'Elige tu Plan'}
          </h1>
          <p className="text-sm text-organic-muted mt-1">
            {paso === 1 && 'Completa la información básica de tu servicio'}
            {paso === 2 && 'Sube al menos una foto de perfil para continuar'}
            {paso === 3 && 'Selecciona el plan que mejor se adapte a tu negocio'}
          </p>
        </div>

        {error && (
          <div className="bg-organic-cancelledSoft border border-organic-cancelled/20 text-organic-cancelled px-4 py-3 rounded-xl text-sm font-medium mb-4">
            {error}
          </div>
        )}

        {/* Paso 1: Datos básicos */}
        {paso === 1 && (
          <div className="bg-white border border-organic-border rounded-2xl p-6 shadow-organic space-y-5">
            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Nombre del Negocio *</label>
              <input
                type="text"
                value={formData.nombre_negocio}
                onChange={(e) => setFormData({ ...formData, nombre_negocio: e.target.value })}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                placeholder="Ej: Saxofonista Pro"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Giro *</label>
              <select
                value={formData.giro}
                onChange={(e) => setFormData({ ...formData, giro: e.target.value })}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
              >
                {Object.entries(giroLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Descripción</label>
              <textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                rows={3}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none resize-none"
                placeholder="Describe tu servicio..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Ciudad *</label>
                <input
                  type="text"
                  value={formData.ciudad}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  placeholder="Ej: Culiacán"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Estado</label>
                <input
                  type="text"
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  placeholder="Ej: Sinaloa"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Teléfono</label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                placeholder="667 000 0000"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Precio desde (MXN) *</label>
                <input
                  type="number"
                  value={formData.precio_desde}
                  onChange={(e) => setFormData({ ...formData, precio_desde: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  placeholder="1800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Precio hasta (MXN)</label>
                <input
                  type="number"
                  value={formData.precio_hasta}
                  onChange={(e) => setFormData({ ...formData, precio_hasta: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  placeholder="7000"
                />
              </div>
            </div>
          </div>
        )}

        {/* Paso 2: Fotos y videos */}
        {paso === 2 && (
          <div className="bg-white border border-organic-border rounded-2xl p-6 shadow-organic space-y-5">
            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Foto de Perfil *</label>
              <p className="text-xs text-organic-muted mb-2">Esta será la imagen principal de tu perfil en el marketplace.</p>
              <ImageUpload
                currentImages={formData.foto_perfil ? [formData.foto_perfil] : []}
                maxFiles={1}
                accept="image/*"
                tipo="foto"
                onUpload={(url) => setFormData({ ...formData, foto_perfil: url })}
                onRemove={() => setFormData({ ...formData, foto_perfil: '' })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Portafolio de Fotos</label>
              <p className="text-xs text-organic-muted mb-2">Sube fotos de tus eventos o trabajos (máximo 10).</p>
              <ImageUpload
                currentImages={formData.fotos_portafolio}
                maxFiles={10}
                accept="image/*"
                tipo="foto"
                onUpload={(url) => setFormData({ ...formData, fotos_portafolio: [...formData.fotos_portafolio, url] })}
                onRemove={(url) => setFormData({ ...formData, fotos_portafolio: formData.fotos_portafolio.filter(u => u !== url) })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Videos</label>
              <p className="text-xs text-organic-muted mb-2">Sube videos de tus presentaciones (opcional, máximo 5).</p>
              <ImageUpload
                currentImages={formData.videos}
                maxFiles={5}
                accept="video/*"
                tipo="video"
                onUpload={(url) => setFormData({ ...formData, videos: [...formData.videos, url] })}
                onRemove={(url) => setFormData({ ...formData, videos: formData.videos.filter(u => u !== url) })}
              />
            </div>
          </div>
        )}

        {/* Paso 3: Elegir plan */}
        {paso === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.values(PLAN_CONFIG).map((plan) => {
                const esSeleccionado = plan.id === planSeleccionado;
                return (
                  <div
                    key={plan.id}
                    onClick={() => setPlanSeleccionado(plan.id)}
                    className={`bg-white border rounded-2xl p-5 cursor-pointer transition-all ${
                      esSeleccionado ? 'ring-2 ring-organic-olive shadow-elevated border-organic-olive' : 'border-organic-border hover:border-organic-olive/50'
                    }`}
                  >
                    <h3 className="text-xl font-editorial font-bold text-organic-text mb-1 text-center">{plan.nombre}</h3>
                    <div className="text-center mb-4">
                      <span className="text-3xl font-bold text-organic-olive tabular-nums">${plan.precioMensual}</span>
                      <span className="text-xs text-organic-muted"> MXN/mes</span>
                    </div>
                    <p className="text-xs text-center text-organic-muted mb-3">
                      Comisión: {(plan.comisionPorcentaje * 100).toFixed(0)}% por evento
                    </p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-organic-settled flex-shrink-0" />
                        <span>Perfil público</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-organic-settled flex-shrink-0" />
                        <span>Galería ({plan.maxFotosGaleria} fotos)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-organic-settled flex-shrink-0" />
                        <span>Chat con clientes</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-organic-settled flex-shrink-0" />
                        <span>Cotizaciones</span>
                      </li>
                      {plan.permisos.accesoAgenda && (
                        <li className="flex items-center gap-2">
                          <Check size={14} className="text-organic-settled flex-shrink-0" />
                          <span>Agenda (calendario)</span>
                        </li>
                      )}
                      {plan.permisos.accesoFinanzas && (
                        <li className="flex items-center gap-2">
                          <Check size={14} className="text-organic-settled flex-shrink-0" />
                          <span>Finanzas</span>
                        </li>
                      )}
                      {plan.destacadoEnBusqueda && (
                        <li className="flex items-center gap-2">
                          <Check size={14} className="text-organic-settled flex-shrink-0" />
                          <span>Destacado en búsqueda</span>
                        </li>
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div className="bg-organic-card border border-organic-border rounded-xl p-4 text-center">
              <p className="text-xs text-organic-muted">
                Puedes cambiar de plan en cualquier momento desde tu perfil. El servicio se activa manualmente cuando estés listo.
              </p>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6 gap-3">
          {paso > 1 && (
            <button
              onClick={handleAnterior}
              className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-organic-card text-organic-text border border-organic-border hover:bg-organic-bg transition-colors"
            >
              <ChevronLeft size={16} strokeWidth={1.75} /> Anterior
            </button>
          )}
          <div className="flex-1"></div>
          {paso < 3 ? (
            <button
              onClick={handleSiguiente}
              className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-organic-olive text-white hover:bg-organic-oliveHover transition-colors"
            >
              Siguiente <ChevronRight size={16} strokeWidth={1.75} />
            </button>
          ) : (
            <button
              onClick={handleCrearPerfil}
              disabled={saving}
              className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-organic-olive text-white hover:bg-organic-oliveHover transition-colors disabled:opacity-50"
            >
              {saving ? 'Creando...' : 'Crear Perfil'}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
