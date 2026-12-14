'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Star, MapPin, Calendar, Music, Camera, Utensils, Flower2, Cake, MessageCircle, Heart, ChevronRight, Play, Pause, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Header from '@/components/layout/Header';

const giroLabels: Record<string, string> = {
  musico: 'Música en vivo',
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

export default function ProveedorPerfilPage() {
  const params = useParams();
  const { data: session } = useSession();
  const puedeContactar = ['cliente', 'admin'].includes((session?.user as any)?.rol);
  const id = params?.slug as string;
  const [proveedor, setProveedor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [selectedPaquete, setSelectedPaquete] = useState<string | null>(null);
  const [favorito, setFavorito] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/proveedores/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          console.error(data.error);
        } else {
          setProveedor(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="min-h-screen bg-organic-bg text-organic-text flex items-center justify-center">Cargando...</div>;
  }

  if (!proveedor) {
    return <div className="min-h-screen bg-organic-bg text-organic-text flex items-center justify-center">Proveedor no encontrado</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cabecera */}
            <Card className="overflow-hidden">
              <div className="h-48 bg-gradient-to-r from-organic-header to-organic-card relative">
                <div className="absolute -bottom-12 left-6">
                  <div className="w-24 h-24 rounded-full bg-white border-4 border-organic-bg flex items-center justify-center overflow-hidden shadow-lg">
                    {proveedor.foto_perfil ? (
                      <img src={proveedor.foto_perfil} alt={proveedor.nombre_negocio} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl font-bold text-organic-olive">{proveedor.nombre_negocio?.charAt(0)}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="pt-16 px-4 sm:px-6 pb-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h1 className="text-2xl sm:text-3xl font-editorial font-bold text-organic-text break-words">{proveedor.nombre_negocio}</h1>
                      {proveedor.verificado && (
                        <Badge variant="success">Verificado</Badge>
                      )}
                    </div>
                    <p className="text-organic-muted flex items-center gap-1">
                      <MapPin size={16} strokeWidth={1.75} />
                      {proveedor.ubicacion?.ciudad}, {proveedor.ubicacion?.estado}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <Star size={18} strokeWidth={1.75} className="text-[#C69214] fill-[#C69214]" />
                      <span className="font-bold text-organic-text">{proveedor.calificacion_promedio}</span>
                      <span className="text-organic-muted">({proveedor.total_reseñas} reseñas)</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setFavorito(!favorito)}
                    className={`p-3 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 rounded-xl border transition-all ${
                      favorito ? 'bg-organic-cancelledSoft border-organic-cancelled text-organic-cancelled' : 'bg-organic-card border-organic-border text-organic-muted hover:text-organic-cancelled'
                    }`}
                  >
                    <Heart size={20} strokeWidth={1.75} fill={favorito ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <p className="text-organic-text mt-4 leading-relaxed">{proveedor.descripcion}</p>
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <p className="text-sm text-organic-muted">
                    Desde <span className="font-bold text-organic-olive tabular-nums">${(proveedor.precio_desde || 0).toLocaleString('es-MX')} MXN</span>
                  </p>
                  <span className="bg-organic-oliveSoft text-organic-olive text-xs font-bold px-3 py-1 rounded-full">
                    {giroLabels[proveedor.giro] || proveedor.giro}
                  </span>
                </div>
              </div>
            </Card>

            {/* Galería */}
            {proveedor.fotos_portafolio && proveedor.fotos_portafolio.length > 0 && (
              <Card className="p-4">
                <h2 className="text-xl font-editorial font-bold text-organic-text mb-4">Galería</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="aspect-[4/3] bg-organic-card rounded-xl overflow-hidden">
                    <img src={proveedor.fotos_portafolio[0]} alt="Foto 1" className="w-full h-full object-cover" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {proveedor.fotos_portafolio.slice(1, 5).map((foto: string, i: number) => (
                      <div key={i} className="aspect-square bg-organic-card rounded-xl overflow-hidden">
                        <img src={foto} alt={`Foto ${i + 2}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {/* Contacto bloqueado */}
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-organic-rescheduledSoft flex items-center justify-center flex-shrink-0">
                  <Lock size={18} strokeWidth={1.75} className="text-organic-rescheduled" />
                </div>
                <div>
                  <p className="text-sm font-bold text-organic-text">Información de contacto bloqueada</p>
                  <p className="text-xs text-organic-muted">
                    El teléfono y email del proveedor se desbloquean automáticamente cuando pagas el anticipo a través de la plataforma.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar Sticky */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="p-6">
                <h3 className="text-lg font-editorial font-bold text-organic-text mb-4">Pre-cotización</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Fecha del evento</label>
                    <input type="date" className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-3 sm:py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Paquete</label>
                    <select className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-3 sm:py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none">
                      <option>Seleccionar paquete</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Ciudad</label>
                    <select className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-3 sm:py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none">
                      <option>{proveedor.ubicacion?.ciudad}</option>
                      <option>Otra ciudad</option>
                    </select>
                  </div>
                  <div className="pt-4 border-t border-organic-border">
                    <Link href={`/contratar/${proveedor._id}`}>
                      <Button variant="primary" size="lg" className="w-full">
                        Continuar contratación
                      </Button>
                    </Link>
                    {puedeContactar && (
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/conversaciones', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ proveedor_id: proveedor._id, mensaje_inicial: 'Hola, me interesa tu servicio' })
                          });
                          const data = await res.json();
                          if (res.ok) {
                            window.location.href = '/mensajes';
                          } else {
                            alert(data.error || 'Error al iniciar conversación');
                          }
                        } catch (error) {
                          console.error('Error:', error);
                        }
                      }}
                      className="w-full mt-2 bg-organic-card text-organic-text font-bold py-3 rounded-xl text-sm border border-organic-border hover:bg-organic-bg transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={16} strokeWidth={1.75} />
                      Enviar mensaje
                    </button>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
