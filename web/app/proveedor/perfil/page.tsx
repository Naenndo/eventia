'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Camera, MapPin, Grid3X3, Play, Plus, X, Edit2, Check, Lock } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import ImageUpload from '@/components/ui/ImageUpload';

export default function ProveedorPerfil() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'fotos' | 'videos'>('fotos');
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
    videos: [] as string[],
    calificacion_promedio: 0,
    total_reseñas: 0
  });
  const [disponible, setDisponible] = useState(true);
  const [plan, setPlan] = useState('BASICO');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Límites de fotos por plan
  const maxFotos = plan === 'PRO' ? 50 : plan === 'ESENCIAL' ? 20 : 3;
  const maxVideos = plan === 'PRO' ? 10 : plan === 'ESENCIAL' ? 5 : 2;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      // Load provider data from API
      fetch(`/api/proveedores/${session?.user?.id}`)
        .then(res => res.json())
        .then(data => {
          if (data && data._id) {
            setFormData({
              nombre_negocio: data.nombre_negocio || session?.user?.name || '',
              giro: data.giro || 'musico',
              descripcion: data.descripcion || '',
              ciudad: data.ubicacion?.ciudad || '',
              estado: data.ubicacion?.estado || '',
              telefono: data.telefono || '',
              precio_desde: data.precio_desde ? String(data.precio_desde) : '',
              precio_hasta: data.precio_hasta ? String(data.precio_hasta) : '',
              foto_perfil: data.foto_perfil || '',
              fotos_portafolio: data.fotos_portafolio || [],
              videos: data.videos || [],
              calificacion_promedio: data.calificacion_promedio || 0,
              total_reseñas: data.total_reseñas || 0
            });
            setPlan(data.plan || 'BASICO');
            setDisponible(data.disponible !== false);
          }
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
    }
  }, [status, session, router]);

  const handleToggleDisponible = async () => {
    const nuevoEstado = !disponible;
    setDisponible(nuevoEstado);
    try {
      const res = await fetch(`/api/proveedores/${session?.user?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disponible: nuevoEstado })
      });
      if (!res.ok) {
        setDisponible(!nuevoEstado); // revertir
        setSaveMessage('Error al cambiar estado de disponibilidad');
      } else {
        setSaveMessage(nuevoEstado ? 'Servicio activado' : 'Servicio desactivado');
      }
    } catch {
      setDisponible(!nuevoEstado);
      setSaveMessage('Error de conexión');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage('');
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
          disponible: disponible,
        })
      });
      const data = await res.json();
      if (res.ok) {
        setEditing(false);
        setSaveMessage('Perfil actualizado correctamente');
      } else {
        setSaveMessage(data.error || 'Error al guardar el perfil');
      }
    } catch {
      setSaveMessage('Error de conexión al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleAddPhoto = () => {
    fileInputRef.current?.click();
  };

  const handleAddVideo = () => {
    videoInputRef.current?.click();
  };

  const giroLabels: Record<string, string> = {
    musico: 'Músico',
    comida: 'Banquetes',
    decoracion: 'Decoración',
    fotografia: 'Fotografía',
    video: 'Video',
    animacion: 'Animación',
    flores: 'Floristería',
    pastel: 'Pastelería',
    transporte: 'Transporte',
    otro: 'Otro'
  };

  if (loading) {
    return <div className="min-h-screen bg-organic-bg text-organic-text flex items-center justify-center">Cargando...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-6 sm:px-8">
        {/* Profile Header (Instagram-like) */}
        <div className="bg-white border border-organic-border rounded-2xl p-6 shadow-organic mb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Profile Photo */}
            <div className="relative flex-shrink-0">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-organic-card border-4 border-organic-bg flex items-center justify-center overflow-hidden">
                {formData.foto_perfil ? (
                  <img src={formData.foto_perfil} alt="Foto de perfil" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-bold text-organic-olive">{formData.nombre_negocio.charAt(0)}</span>
                )}
              </div>
              {editing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-11 h-11 rounded-full bg-organic-olive text-white flex items-center justify-center shadow-lg"
                >
                  <Camera size={16} strokeWidth={1.75} />
                </button>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                <h1 className="text-2xl font-editorial font-bold text-organic-text break-words">{formData.nombre_negocio}</h1>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="bg-organic-oliveSoft text-organic-olive text-xs font-bold px-3 py-1 rounded-full">
                    {giroLabels[formData.giro]}
                  </span>
                  <span className="bg-organic-settledSoft text-organic-settled text-xs font-bold px-3 py-1 rounded-full">
                    Verificado
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-1 text-organic-muted mb-3">
                <MapPin size={14} strokeWidth={1.75} />
                <span className="text-sm">{formData.ciudad}, {formData.estado}</span>
              </div>

              <p className="text-sm text-organic-text leading-relaxed mb-3">{formData.descripcion}</p>

              <div className="flex items-center justify-center sm:justify-start gap-4 text-sm">
                <div className="text-center">
                  <p className="font-bold text-organic-text tabular-nums">{formData.fotos_portafolio.length}</p>
                  <p className="text-xs text-organic-muted">Fotos</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-organic-text tabular-nums">{formData.videos.length}</p>
                  <p className="text-xs text-organic-muted">Videos</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-organic-text tabular-nums">{formData.calificacion_promedio ? Number(formData.calificacion_promedio).toFixed(1) : '0.0'}</p>
                  <p className="text-xs text-organic-muted">Calificación</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-organic-text tabular-nums">{formData.total_reseñas || 0}</p>
                  <p className="text-xs text-organic-muted">Reseñas</p>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-3 mt-4 flex-wrap">
                <p className="text-sm text-organic-muted">
                  Desde <span className="font-bold text-organic-olive tabular-nums">${parseInt(formData.precio_desde || '0').toLocaleString('es-MX')} MXN</span>
                </p>
                <button
                  onClick={handleToggleDisponible}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                    disponible
                      ? 'bg-organic-settledSoft text-organic-settled border border-organic-settled/30'
                      : 'bg-organic-cancelledSoft text-organic-cancelled border border-organic-cancelled/30'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${disponible ? 'bg-organic-settled' : 'bg-organic-cancelled'}`}></span>
                  {disponible ? 'Servicio Activo' : 'Servicio Inactivo'}
                </button>
                {editing ? (
                  <button
                    onClick={handleSave}
                    className="min-h-[44px] bg-organic-olive text-white font-bold px-4 py-2 rounded-xl text-sm hover:bg-organic-oliveHover transition-colors flex items-center gap-1"
                  >
                    <Check size={14} strokeWidth={1.75} /> Guardar
                  </button>
                ) : (
                  <button
                    onClick={() => setEditing(true)}
                    className="min-h-[44px] bg-organic-card text-organic-text font-bold px-4 py-2 rounded-xl text-sm border border-organic-border hover:bg-organic-bg transition-colors flex items-center gap-1"
                  >
                    <Edit2 size={14} strokeWidth={1.75} /> Editar Perfil
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contacto bloqueado (se desbloquea con anticipo) */}
        <div className="bg-organic-card border border-organic-border rounded-2xl p-4 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-organic-rescheduledSoft flex items-center justify-center">
            <Lock size={18} strokeWidth={1.75} className="text-organic-rescheduled" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-organic-text">Información de contacto bloqueada</p>
            <p className="text-xs text-organic-muted">
              El teléfono y email del proveedor se desbloquean automáticamente cuando un cliente paga el anticipo a través de la plataforma.
            </p>
          </div>
        </div>

        {/* Edit Form (when editing) */}
        {editing && (
          <div className="bg-white border border-organic-border rounded-2xl p-6 shadow-organic mb-6 space-y-5">
            <h2 className="text-lg font-editorial font-bold text-organic-text mb-4">Editar Perfil</h2>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Nombre del Negocio</label>
              <input
                type="text"
                value={formData.nombre_negocio}
                onChange={(e) => setFormData({ ...formData, nombre_negocio: e.target.value })}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Giro</label>
              <select
                value={formData.giro}
                onChange={(e) => setFormData({ ...formData, giro: e.target.value })}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
              >
                <option value="musico">Músico</option>
                <option value="comida">Banquetes</option>
                <option value="decoracion">Decoración</option>
                <option value="fotografia">Fotografía</option>
                <option value="video">Video</option>
                <option value="animacion">Animación</option>
                <option value="flores">Floristería</option>
                <option value="pastel">Pastelería</option>
                <option value="transporte">Transporte</option>
                <option value="otro">Otro</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Descripción</label>
              <textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                rows={4}
                className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Ciudad</label>
                <input
                  type="text"
                  value={formData.ciudad}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Estado</label>
                <input
                  type="text"
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Precio desde (MXN)</label>
                <input
                  type="number"
                  value={formData.precio_desde}
                  onChange={(e) => setFormData({ ...formData, precio_desde: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Precio hasta (MXN)</label>
                <input
                  type="number"
                  value={formData.precio_hasta}
                  onChange={(e) => setFormData({ ...formData, precio_hasta: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Foto de Perfil</label>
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
              <ImageUpload
                currentImages={formData.fotos_portafolio}
                maxFiles={maxFotos}
                accept="image/*"
                tipo="foto"
                onUpload={(url) => setFormData({ ...formData, fotos_portafolio: [...formData.fotos_portafolio, url] })}
                onRemove={(url) => setFormData({ ...formData, fotos_portafolio: formData.fotos_portafolio.filter(u => u !== url) })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Videos</label>
              <ImageUpload
                currentImages={formData.videos}
                maxFiles={maxVideos}
                accept="video/*"
                tipo="video"
                onUpload={(url) => setFormData({ ...formData, videos: [...formData.videos, url] })}
                onRemove={(url) => setFormData({ ...formData, videos: formData.videos.filter(u => u !== url) })}
              />
            </div>

            {saveMessage && (
              <div className={`text-sm font-bold px-4 py-2 rounded-xl ${saveMessage.includes('correctamente') ? 'bg-organic-settledSoft text-organic-settled' : 'bg-organic-cancelledSoft text-organic-cancelled'}`}>
                {saveMessage}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 min-h-[44px] bg-organic-olive text-white font-bold py-3 rounded-xl text-sm hover:bg-organic-oliveHover transition-colors disabled:opacity-50"
              >
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 min-h-[44px] bg-organic-card text-organic-text font-bold py-3 rounded-xl text-sm border border-organic-border hover:bg-organic-bg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Tabs: Fotos / Videos */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('fotos')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'fotos'
                ? 'bg-organic-olive text-white'
                : 'bg-organic-card text-organic-muted border border-organic-border hover:text-organic-text'
            }`}
          >
            <Grid3X3 size={14} strokeWidth={1.75} className="inline mr-1" /> Fotos ({formData.fotos_portafolio.length})
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'videos'
                ? 'bg-organic-olive text-white'
                : 'bg-organic-card text-organic-muted border border-organic-border hover:text-organic-text'
            }`}
          >
            <Play size={14} strokeWidth={1.75} className="inline mr-1" /> Videos ({formData.videos.length})
          </button>
        </div>

        {/* Gallery Grid (Instagram-like) */}
        {activeTab === 'fotos' && (
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {formData.fotos_portafolio.map((foto, i) => (
              <div key={i} className="aspect-square bg-organic-card rounded-xl overflow-hidden relative group">
                <img src={foto} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                {editing && (
                  <button className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"><span className="w-6 h-6 rounded-full bg-organic-cancelled text-white flex items-center justify-center">
                    <X size={12} strokeWidth={1.75} />
                  </span></button>
                )}
              </div>
            ))}
            {editing && (
              <button
                onClick={handleAddPhoto}
                className="aspect-square bg-organic-card border-2 border-dashed border-organic-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-organic-olive transition-colors cursor-pointer"
              >
                <Plus size={24} strokeWidth={1.75} className="text-organic-muted" />
                <span className="text-xs text-organic-muted">Agregar foto</span>
              </button>
            )}
          </div>
        )}

        {activeTab === 'videos' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {formData.videos.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-organic-card border border-organic-border rounded-2xl">
                <Play size={32} strokeWidth={1.75} className="text-organic-muted mx-auto mb-2" />
                <p className="text-organic-muted text-sm">No hay videos aún</p>
                {editing && (
                  <button
                    onClick={handleAddVideo}
                    className="mt-3 min-h-[44px] px-4 text-organic-olive font-bold text-sm hover:underline"
                  >
                    + Agregar video
                  </button>
                )}
              </div>
            ) : (
              formData.videos.map((video, i) => (
                <div key={i} className="aspect-video bg-organic-card rounded-xl overflow-hidden relative">
                  <video src={video} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-organic-olive/80 flex items-center justify-center">
                      <Play size={20} strokeWidth={1.75} className="text-white ml-1" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Hidden file inputs */}
        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" />
        <input ref={videoInputRef} type="file" accept="video/*" multiple className="hidden" />
      </div>
    </main>
  );
}
