'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Send, Plus, Calendar, Clock, MapPin, MessageSquare, Check, X, ChevronDown, DollarSign, Package, AlertCircle, User, ArrowLeft } from 'lucide-react';
import { formatMXN } from '@/lib/utils';
import Header from '@/components/layout/Header';

export default function ChatPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [conversaciones, setConversaciones] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<any[]>([]);
  const [conversacionActiva, setConversacionActiva] = useState<any>(null);
  const [filtro, setFiltro] = useState('Todos');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarCotizacion, setMostrarCotizacion] = useState(false);
  const [formularioData, setFormularioData] = useState({
    tipo_evento: 'Boda',
    fecha: '',
    fecha_por_definir: false,
    hora_inicio: '',
    hora_fin: '',
    horario_por_definir: false,
    duracion_servicio: '1 hora',
    ubicacion: '',
    notas: ''
  });
  const [cotizacionData, setCotizacionData] = useState({
    tipo: 'paquetes' as 'paquetes' | 'unico',
    paquetes: [{ nombre: '', precio: '', descripcion: '', duracion: '' }],
    precio_unico: '',
    descripcion_unico: '',
    incluye: ['1 petición especial incluida', 'Equipo de sonido', 'Vestimenta acorde al evento'],
    extras: [] as { nombre: string; precio: number }[]
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const rol = (session?.user as any)?.rol;

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchConversaciones();
    }
  }, [status, router]);

  useEffect(() => {
    if (activeId) {
      fetchMensajes(activeId);
      fetch(`/api/conversaciones/${activeId}/leer`, { method: 'PUT' });
    }
  }, [activeId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const fetchConversaciones = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/conversaciones');
      const data = await res.json();
      if (Array.isArray(data)) {
        setConversaciones(data);
        if (data.length > 0 && !activeId && window.matchMedia('(min-width: 768px)').matches) {
          setActiveId(data[0]._id);
        }
      }
    } catch (error) {
      console.error('Error al cargar conversaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMensajes = async (convId: string) => {
    try {
      const res = await fetch(`/api/conversaciones/${convId}`);
      const data = await res.json();
      if (data.mensajes) {
        setMensajes(data.mensajes);
      }
      if (data.conversacion) {
        setConversacionActiva(data.conversacion);
      }
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
    }
  };

  const handleEnviar = async () => {
    if (!input.trim() || !activeId) return;
    setEnviando(true);
    try {
      const res = await fetch(`/api/conversaciones/${activeId}/mensajes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contenido: input.trim(), tipo: 'texto' })
      });
      if (res.ok) {
        setInput('');
        fetchMensajes(activeId);
        fetchConversaciones();
      }
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
    } finally {
      setEnviando(false);
    }
  };

  const handleEnviarFormulario = async () => {
    if (!activeId) return;
    setEnviando(true);
    try {
      const res = await fetch(`/api/conversaciones/${activeId}/formulario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo_evento: formularioData.tipo_evento,
          fecha: formularioData.fecha_por_definir ? 'por_definir' : formularioData.fecha,
          hora_inicio: formularioData.horario_por_definir ? 'por_definir' : formularioData.hora_inicio,
          hora_fin: formularioData.horario_por_definir ? 'por_definir' : formularioData.hora_fin,
          duracion_servicio: formularioData.duracion_servicio,
          ubicacion: formularioData.ubicacion,
          notas: formularioData.notas
        })
      });
      if (res.ok) {
        setMostrarFormulario(false);
        fetchMensajes(activeId);
        fetchConversaciones();
      } else {
        const data = await res.json();
        alert(data.error || 'Error al enviar formulario');
      }
    } catch (error) {
      console.error('Error al enviar formulario:', error);
    } finally {
      setEnviando(false);
    }
  };

  const handleDisponibilidad = async (disponible: boolean) => {
    if (!activeId) return;
    setEnviando(true);
    try {
      const res = await fetch(`/api/conversaciones/${activeId}/disponibilidad`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disponible,
          mensaje: disponible ? 'Tengo disponibilidad para esa fecha' : 'No tengo disponibilidad para esa fecha'
        })
      });
      if (res.ok) {
        fetchMensajes(activeId);
        fetchConversaciones();
      }
    } catch (error) {
      console.error('Error al marcar disponibilidad:', error);
    } finally {
      setEnviando(false);
    }
  };

  const handleEnviarCotizacion = async () => {
    if (!activeId) return;
    setEnviando(true);
    try {
      const cotizacion = {
        paquetes: cotizacionData.tipo === 'paquetes' ? cotizacionData.paquetes.filter(p => p.nombre && p.precio) : [],
        precio_unico: cotizacionData.tipo === 'unico' ? parseFloat(cotizacionData.precio_unico) : null,
        descripcion_unico: cotizacionData.tipo === 'unico' ? cotizacionData.descripcion_unico : '',
        incluye: cotizacionData.incluye,
        extras: cotizacionData.extras
      };

      const res = await fetch(`/api/conversaciones/${activeId}/cotizacion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cotizacion)
      });
      if (res.ok) {
        setMostrarCotizacion(false);
        fetchMensajes(activeId);
        fetchConversaciones();
      } else {
        const data = await res.json();
        alert(data.error || 'Error al enviar cotización');
      }
    } catch (error) {
      console.error('Error al enviar cotización:', error);
    } finally {
      setEnviando(false);
    }
  };

  const handleAceptarCotizacion = async (mensajeId: string, paqueteNombre?: string) => {
    if (!activeId) return;
    setEnviando(true);
    try {
      const res = await fetch(`/api/conversaciones/${activeId}/aceptar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje_id: mensajeId,
          paquete_seleccionado: paqueteNombre || null,
          extras_seleccionados: []
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Cotización aceptada! Evento ${data.numero_evento} creado. Anticipo: $${data.anticipo.toLocaleString('es-MX')} MXN`);
        fetchMensajes(activeId);
        fetchConversaciones();
      } else {
        alert(data.error || 'Error al aceptar cotización');
      }
    } catch (error) {
      console.error('Error al aceptar cotización:', error);
    } finally {
      setEnviando(false);
    }
  };

  const handleRechazarCotizacion = async () => {
    // In a real app, this would update the conversation status
    alert('Cotización rechazada. Puedes negociar con el proveedor.');
  };

  if (status === 'loading' || loading) {
    return <div className="min-h-screen bg-organic-bg text-organic-text flex items-center justify-center">Cargando...</div>;
  }

  if (!session) {
    return null;
  }

  const activeConv = conversaciones.find((c) => c._id === activeId);
  const counterpartName = rol === 'proveedor'
    ? activeConv?.cliente_id?.nombre || 'Cliente'
    : activeConv?.proveedor_id?.nombre_negocio || activeConv?.proveedor_id?.nombre || 'Proveedor';

  const filteredConvs = conversaciones.filter((c) => {
    if (filtro === 'Todos') return true;
    return c.estado === (filtro === 'Pendientes' ? 'cotizacion_enviada' : 'evento_agendado');
  });

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text flex flex-col">
      <Header />
      <div className="flex-1 flex overflow-hidden" style={{ height: 'calc(100vh - 64px)' }}>
        {/* Columna Izquierda: Lista de conversaciones */}
        <div className={`${activeId ? 'hidden' : 'flex'} md:flex w-full md:w-[28%] border-r border-organic-border bg-organic-card flex-col`}>
          <div className="p-4 border-b border-organic-border">
            <h2 className="font-editorial text-lg font-bold text-organic-text mb-3">Mensajes</h2>
            <div className="flex gap-2 mb-3">
              {['Todos', 'Pendientes', 'Agendados'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFiltro(f)}
                  className={`px-3 py-2 min-h-[44px] md:min-h-0 md:py-1 rounded-full text-xs font-semibold transition-all ${
                    filtro === f
                      ? 'bg-organic-olive text-white'
                      : 'bg-organic-bg text-organic-muted border border-organic-border hover:text-organic-text'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar conversación..."
                className="w-full min-h-[44px] bg-organic-bg border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text placeholder-organic-muted focus:border-organic-olive focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredConvs.map((conv) => (
              <button
                key={conv._id}
                onClick={() => setActiveId(conv._id)}
                className={`w-full text-left p-4 border-b border-organic-border/50 transition-all hover:bg-organic-bg/50 ${
                  activeId === conv._id ? 'bg-organic-bg border-l-2 border-l-organic-olive' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-organic-olive/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-organic-olive font-bold text-sm">
                      {(rol === 'proveedor' ? conv.cliente_id?.nombre : conv.proveedor_id?.nombre_negocio || conv.proveedor_id?.nombre)?.charAt(0) || '?'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-organic-text text-sm truncate">
                        {rol === 'proveedor' ? conv.cliente_id?.nombre : conv.proveedor_id?.nombre_negocio || conv.proveedor_id?.nombre}
                      </p>
                      <span className="text-[10px] text-organic-muted">
                        {new Date(conv.ultimo_mensaje).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-organic-muted truncate mt-1">
                      {conv.estado === 'cotizacion_enviada' ? 'Cotización enviada' :
                       conv.estado === 'evento_agendado' ? 'Evento agendado' :
                       conv.estado === 'completado' ? 'Completado' : 'Activa'}
                    </p>
                  </div>
                  {(rol === 'proveedor' ? conv.no_leidos_proveedor : conv.no_leidos_cliente) > 0 && (
                    <span className="w-5 h-5 rounded-full bg-organic-olive text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      {rol === 'proveedor' ? conv.no_leidos_proveedor : conv.no_leidos_cliente}
                    </span>
                  )}
                </div>
              </button>
            ))}
            {conversaciones.length === 0 && (
              <div className="p-8 text-center">
                <MessageSquare size={32} strokeWidth={1.75} className="text-organic-muted mx-auto mb-2" />
                <p className="text-organic-muted text-sm">No hay conversaciones</p>
                <p className="text-organic-muted text-xs mt-1">Inicia un chat desde el perfil de un proveedor</p>
              </div>
            )}
          </div>
        </div>

        {/* Columna Central: Mensajes */}
        <div className={`${activeId ? 'flex' : 'hidden'} md:flex flex-1 min-w-0 flex-col bg-organic-bg`}>
          {activeId && conversacionActiva ? (
            <>
              <div className="p-3 md:p-4 border-b border-organic-border bg-organic-card">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <button
                      onClick={() => setActiveId(null)}
                      className="md:hidden -ml-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-organic-text hover:bg-organic-bg transition-colors flex-shrink-0"
                      aria-label="Volver a conversaciones"
                    >
                      <ArrowLeft size={20} strokeWidth={1.75} />
                    </button>
                    <div className="min-w-0">
                      <p className="font-bold text-organic-text truncate">
                        {rol === 'proveedor' ? conversacionActiva.cliente_id?.nombre : conversacionActiva.proveedor_id?.nombre_negocio || conversacionActiva.proveedor_id?.nombre}
                      </p>
                      <p className="text-xs text-organic-muted truncate">
                        {rol === 'proveedor' ? 'Cliente' : conversacionActiva.proveedor_id?.giro || 'Proveedor'}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 whitespace-nowrap ${
                    conversacionActiva.estado === 'cotizacion_enviada' ? 'bg-organic-rescheduledSoft text-organic-rescheduled' :
                    conversacionActiva.estado === 'evento_agendado' ? 'bg-organic-settledSoft text-organic-settled' :
                    'bg-organic-oliveSoft text-organic-olive'
                  }`}>
                    {conversacionActiva.estado === 'cotizacion_enviada' ? 'Cotización enviada' :
                     conversacionActiva.estado === 'evento_agendado' ? 'Evento agendado' :
                     conversacionActiva.estado === 'completado' ? 'Completado' : 'Activa'}
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4">
                {mensajes.map((msg) => (
                  <div key={msg._id} className={`flex ${msg.remitente_id === session?.user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className="max-w-[85%] min-w-0">
                      {/* Formulario inicial */}
                      {msg.tipo === 'formulario_inicial' && msg.formulario && (
                        <div className="bg-organic-card border border-organic-border rounded-2xl p-4 mb-1">
                          <p className="text-xs font-bold text-organic-olive uppercase tracking-wider mb-3">Formulario de Evento</p>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-organic-muted">Tipo:</span>
                              <span className="font-semibold text-organic-text">{msg.formulario.tipo_evento}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-organic-muted">Fecha:</span>
                              <span className="font-semibold text-organic-text">{msg.formulario.fecha === 'por_definir' ? 'Por definir' : msg.formulario.fecha}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-organic-muted">Horario:</span>
                              <span className="font-semibold text-organic-text">
                                {msg.formulario.hora_inicio === 'por_definir' ? 'Por definir' : `${msg.formulario.hora_inicio} - ${msg.formulario.hora_fin}`}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-organic-muted">Duración:</span>
                              <span className="font-semibold text-organic-text">{msg.formulario.duracion_servicio}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-organic-muted">Ubicación:</span>
                              <span className="font-semibold text-organic-text">{msg.formulario.ubicacion === 'por_definir' ? 'Por definir' : msg.formulario.ubicacion}</span>
                            </div>
                            {msg.formulario.notas && (
                              <div className="pt-2 border-t border-organic-border">
                                <span className="text-organic-muted text-xs">Notas:</span>
                                <p className="text-organic-text text-xs mt-1">{msg.formulario.notas}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Cotización */}
                      {msg.tipo === 'cotizacion' && msg.cotizacion && (
                        <div className="bg-organic-card border border-organic-olive/30 rounded-2xl p-4 mb-1">
                          <p className="text-xs font-bold text-organic-olive uppercase tracking-wider mb-3">Cotización</p>
                          {msg.cotizacion.paquetes?.map((p: any, i: number) => (
                            <div key={i} className="bg-white border border-organic-border rounded-xl p-3 mb-2">
                              <p className="font-bold text-organic-text">{p.nombre}</p>
                              <p className="text-2xl font-bold text-organic-olive tabular-nums">${p.precio?.toLocaleString('es-MX')} MXN</p>
                              <p className="text-xs text-organic-muted">{p.descripcion}</p>
                              {p.duracion && <p className="text-xs text-organic-muted mt-1">Duración: {p.duracion}</p>}
                            </div>
                          ))}
                          {msg.cotizacion.precio_unico && (
                            <div className="bg-white border border-organic-border rounded-xl p-3 mb-2">
                              <p className="font-bold text-organic-text">{msg.cotizacion.descripcion_unico || 'Cotización única'}</p>
                              <p className="text-2xl font-bold text-organic-olive tabular-nums">${msg.cotizacion.precio_unico?.toLocaleString('es-MX')} MXN</p>
                            </div>
                          )}
                          {msg.cotizacion.incluye && msg.cotizacion.incluye.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-bold text-organic-text mb-1">Incluye:</p>
                              <ul className="space-y-1">
                                {msg.cotizacion.incluye.map((item: string, i: number) => (
                                  <li key={i} className="text-xs text-organic-muted flex items-center gap-1">
                                    <Check size={12} strokeWidth={1.75} className="text-organic-settled" /> {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {msg.cotizacion.extras && msg.cotizacion.extras.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-bold text-organic-text mb-1">Extras disponibles:</p>
                              <ul className="space-y-1">
                                {msg.cotizacion.extras.map((extra: any, i: number) => (
                                  <li key={i} className="text-xs text-organic-muted flex items-center justify-between">
                                    <span>{extra.nombre}</span>
                                    <span className="font-bold text-organic-text tabular-nums">+${extra.precio?.toLocaleString('es-MX')} MXN</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {rol === 'cliente' && conversacionActiva?.estado === 'cotizacion_enviada' && (
                            <div className="mt-4 flex gap-2">
                              <button
                                onClick={() => handleAceptarCotizacion(msg._id, msg.cotizacion?.paquetes?.[0]?.nombre)}
                                className="flex-1 min-h-[44px] bg-organic-olive text-white font-bold py-2 rounded-xl text-xs hover:bg-organic-oliveHover transition-colors flex items-center justify-center gap-1"
                                disabled={enviando}
                              >
                                <Check size={14} strokeWidth={1.75} /> Aceptar y Pagar Anticipo
                              </button>
                              <button
                                onClick={handleRechazarCotizacion}
                                className="flex-1 min-h-[44px] bg-organic-card text-organic-text font-bold py-2 rounded-xl text-xs border border-organic-border hover:bg-organic-bg transition-colors"
                              >
                                Rechazar
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Disponibilidad */}
                      {msg.tipo === 'disponibilidad' && msg.disponibilidad && (
                        <div className={`rounded-2xl p-3 mb-1 ${
                          msg.disponibilidad.disponible
                            ? 'bg-organic-settledSoft border border-organic-settled/20'
                            : 'bg-organic-cancelledSoft border border-organic-cancelled/20'
                        }`}>
                          <p className={`text-sm font-bold ${
                            msg.disponibilidad.disponible ? 'text-organic-settled' : 'text-organic-cancelled'
                          }`}>
                            {msg.disponibilidad.disponible ? 'Disponibilidad confirmada' : 'No disponible'}
                          </p>
                          <p className="text-xs text-organic-muted mt-1">{msg.disponibilidad.mensaje}</p>
                          {msg.disponibilidad.fecha_alternativa && (
                            <p className="text-xs text-organic-muted mt-1">Fecha alternativa: {msg.disponibilidad.fecha_alternativa}</p>
                          )}
                        </div>
                      )}

                      {/* Sistema */}
                      {msg.tipo === 'sistema' && (
                        <div className="bg-organic-oliveSoft border border-organic-olive/20 rounded-2xl p-3 mb-1">
                          <p className="text-sm text-organic-olive font-medium">{msg.contenido}</p>
                        </div>
                      )}

                      {/* Texto normal */}
                      {msg.tipo === 'texto' && (
                        <div className={`rounded-2xl p-3 ${
                          msg.remitente_id === session?.user?.id
                            ? 'bg-organic-oliveSoft border border-organic-olive/20'
                            : 'bg-organic-card border border-organic-border'
                        }`}>
                          <p className="text-sm text-organic-text">{msg.contenido}</p>
                        </div>
                      )}

                      <p className="text-[10px] text-organic-muted mt-1 px-1">
                        {new Date(msg.fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Acciones del proveedor */}
                {rol === 'proveedor' && activeConv && !activeConv.formulario_enviado && (
                  <div className="bg-organic-card border border-organic-border rounded-2xl p-4">
                    <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-3">Esperando formulario del cliente</p>
                    <p className="text-sm text-organic-muted">El cliente debe llenar el formulario inicial de evento para continuar.</p>
                  </div>
                )}

                {rol === 'proveedor' && activeConv && activeConv.formulario_enviado && activeConv.estado === 'activa' && (
                  <div className="bg-organic-card border border-organic-border rounded-2xl p-4">
                    <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-3">Acciones del proveedor</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleDisponibilidad(true)}
                        className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold bg-organic-settledSoft text-organic-settled border border-organic-settled/20 hover:bg-organic-settled/10 transition-colors flex items-center gap-1"
                        disabled={enviando}
                      >
                        <Check size={14} strokeWidth={1.75} /> Disponible
                      </button>
                      <button
                        onClick={() => handleDisponibilidad(false)}
                        className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold bg-organic-cancelledSoft text-organic-cancelled border border-organic-cancelled/20 hover:bg-organic-cancelled/10 transition-colors flex items-center gap-1"
                        disabled={enviando}
                      >
                        <X size={14} strokeWidth={1.75} /> No disponible
                      </button>
                      <button
                        onClick={() => setMostrarCotizacion(true)}
                        className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold bg-organic-oliveSoft text-organic-olive border border-organic-olive/20 hover:bg-organic-olive/10 transition-colors flex items-center gap-1"
                      >
                        <Plus size={14} strokeWidth={1.75} /> Enviar cotización
                      </button>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input de mensaje */}
              <div className="sticky bottom-0 z-10 p-3 md:p-4 border-t border-organic-border bg-organic-card">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleEnviar()}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 min-w-0 min-h-[44px] bg-organic-bg border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text placeholder-organic-muted focus:border-organic-olive focus:outline-none"
                  />
                  <button
                    onClick={handleEnviar}
                    disabled={enviando || !input.trim()}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-organic-olive text-white p-3 rounded-xl hover:bg-organic-oliveHover transition-colors disabled:opacity-50"
                  >
                    <Send size={18} strokeWidth={1.75} />
                  </button>
                </div>
                {/* Respuestas rápidas */}
                <div className="flex gap-2 mt-2 overflow-x-auto">
                  {['¿Disponible?', 'Gracias', '¿Cuándo?', 'Perfecto', 'Entendido'].map((reply) => (
                    <button
                      key={reply}
                      onClick={() => setInput(reply)}
                      className="px-3 py-2 min-h-[44px] md:min-h-0 md:py-1 rounded-full text-xs font-semibold bg-organic-bg border border-organic-border text-organic-muted hover:text-organic-text hover:border-organic-olive/50 transition-all whitespace-nowrap"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col">
              {activeId && (
                <div className="md:hidden p-3 border-b border-organic-border bg-organic-card">
                  <button
                    onClick={() => setActiveId(null)}
                    className="min-h-[44px] flex items-center gap-1 text-sm font-semibold text-organic-olive"
                  >
                    <ArrowLeft size={20} strokeWidth={1.75} /> Conversaciones
                  </button>
                </div>
              )}
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center">
                  <MessageSquare size={48} strokeWidth={1.75} className="text-organic-muted mx-auto mb-4" />
                  <p className="text-organic-muted text-lg">Selecciona una conversación</p>
                  <p className="text-organic-muted text-sm mt-1">O inicia un chat desde el perfil de un proveedor</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Columna Derecha: Contexto del Evento */}
        {activeId && conversacionActiva && (
          <div className="hidden lg:flex w-[28%] border-l border-organic-border bg-organic-card flex-col p-4">
            <h3 className="font-editorial text-lg font-bold text-organic-text mb-4">Contexto del Evento</h3>
            <div className="space-y-3 text-sm">
              <div className="bg-organic-bg rounded-xl p-3">
                <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-1">Estado</p>
                <p className="font-bold text-organic-olive capitalize">{conversacionActiva.estado?.replace('_', ' ')}</p>
              </div>
              <div className="bg-organic-bg rounded-xl p-3">
                <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-1">Formulario</p>
                <p className="font-bold text-organic-text">{conversacionActiva.formulario_enviado ? 'Enviado' : 'Pendiente'}</p>
              </div>
              <div className="bg-organic-bg rounded-xl p-3">
                <p className="text-xs font-bold text-organic-muted uppercase tracking-wider mb-1">Cotización</p>
                <p className="font-bold text-organic-text">{conversacionActiva.cotizacion_aceptada ? 'Aceptada' : 'Pendiente'}</p>
              </div>
            </div>
            <div className="mt-auto pt-4">
              <button className="w-full bg-organic-olive text-white font-bold py-3 rounded-xl text-sm hover:bg-organic-oliveHover transition-colors">
                Ver recibo PDF
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Formulario Inicial (Cliente) */}
      {mostrarFormulario && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm">
          <div className="bg-white border border-organic-border rounded-2xl shadow-elevated w-full max-w-lg p-4 sm:p-6 animate-view">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-editorial font-bold text-organic-text">Formulario de Evento</h3>
              <button onClick={() => setMostrarFormulario(false)} className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-organic-card">
                <X size={18} strokeWidth={1.75} className="text-organic-muted" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Tipo de evento</label>
                <select
                  value={formularioData.tipo_evento}
                  onChange={(e) => setFormularioData({ ...formularioData, tipo_evento: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                >
                  <option>Boda</option>
                  <option>XV Años</option>
                  <option>Cumpleaños</option>
                  <option>Cena Corporativa</option>
                  <option>Serenata</option>
                  <option>Ceremonia</option>
                  <option>Otro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Fecha del evento</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={formularioData.fecha}
                    onChange={(e) => setFormularioData({ ...formularioData, fecha: e.target.value, fecha_por_definir: false })}
                    disabled={formularioData.fecha_por_definir}
                    className="flex-1 bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none disabled:opacity-50"
                  />
                  <label className="flex items-center gap-1 text-xs text-organic-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formularioData.fecha_por_definir}
                      onChange={(e) => setFormularioData({ ...formularioData, fecha_por_definir: e.target.checked, fecha: '' })}
                      className="w-3 h-3"
                    />
                    Por definir
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Hora inicio</label>
                  <input
                    type="time"
                    value={formularioData.hora_inicio}
                    onChange={(e) => setFormularioData({ ...formularioData, hora_inicio: e.target.value, horario_por_definir: false })}
                    disabled={formularioData.horario_por_definir}
                    className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Hora fin</label>
                  <input
                    type="time"
                    value={formularioData.hora_fin}
                    onChange={(e) => setFormularioData({ ...formularioData, hora_fin: e.target.value, horario_por_definir: false })}
                    disabled={formularioData.horario_por_definir}
                    className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-organic-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={formularioData.horario_por_definir}
                  onChange={(e) => setFormularioData({ ...formularioData, horario_por_definir: e.target.checked, hora_inicio: '', hora_fin: '' })}
                  className="w-3 h-3"
                />
                Horario por definir
              </label>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Duración del servicio</label>
                <select
                  value={formularioData.duracion_servicio}
                  onChange={(e) => setFormularioData({ ...formularioData, duracion_servicio: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                >
                  <option>30 minutos</option>
                  <option>1 hora</option>
                  <option>2 horas</option>
                  <option>3 horas</option>
                  <option>4+ horas</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Ubicación</label>
                <input
                  type="text"
                  value={formularioData.ubicacion}
                  onChange={(e) => setFormularioData({ ...formularioData, ubicacion: e.target.value })}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  placeholder="Ciudad o dirección (o 'Por definir')"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Notas adicionales</label>
                <textarea
                  value={formularioData.notas}
                  onChange={(e) => setFormularioData({ ...formularioData, notas: e.target.value })}
                  rows={3}
                  className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none resize-none"
                  placeholder="Detalles adicionales del evento..."
                />
              </div>
              <button
                onClick={handleEnviarFormulario}
                disabled={enviando}
                className="w-full bg-organic-olive text-white font-bold py-3 rounded-xl text-sm hover:bg-organic-oliveHover transition-colors disabled:opacity-50"
              >
                {enviando ? 'Enviando...' : 'Enviar Formulario'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Cotización del Proveedor */}
      {mostrarCotizacion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm">
          <div className="bg-white border border-organic-border rounded-2xl shadow-elevated w-full max-w-lg p-4 sm:p-6 animate-view max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-editorial font-bold text-organic-text">Enviar Cotización</h3>
              <button onClick={() => setMostrarCotizacion(false)} className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-organic-card">
                <X size={18} strokeWidth={1.75} className="text-organic-muted" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Tipo de cotización</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCotizacionData({ ...cotizacionData, tipo: 'paquetes' })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      cotizacionData.tipo === 'paquetes'
                        ? 'bg-organic-olive text-white'
                        : 'bg-organic-card text-organic-muted border border-organic-border'
                    }`}
                  >
                    Paquetes
                  </button>
                  <button
                    onClick={() => setCotizacionData({ ...cotizacionData, tipo: 'unico' })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      cotizacionData.tipo === 'unico'
                        ? 'bg-organic-olive text-white'
                        : 'bg-organic-card text-organic-muted border border-organic-border'
                    }`}
                  >
                    Precio único
                  </button>
                </div>
              </div>

              {cotizacionData.tipo === 'paquetes' && (
                <div className="space-y-3">
                  {cotizacionData.paquetes.map((p, i) => (
                    <div key={i} className="bg-organic-card border border-organic-border rounded-xl p-3 space-y-2">
                      <input
                        type="text"
                        placeholder="Nombre del paquete"
                        value={p.nombre}
                        onChange={(e) => {
                          const newPaquetes = [...cotizacionData.paquetes];
                          newPaquetes[i].nombre = e.target.value;
                          setCotizacionData({ ...cotizacionData, paquetes: newPaquetes });
                        }}
                        className="w-full bg-white border border-organic-border rounded-lg px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="Precio (MXN)"
                          value={p.precio}
                          onChange={(e) => {
                            const newPaquetes = [...cotizacionData.paquetes];
                            newPaquetes[i].precio = e.target.value;
                            setCotizacionData({ ...cotizacionData, paquetes: newPaquetes });
                          }}
                          className="w-full bg-white border border-organic-border rounded-lg px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Duración"
                          value={p.duracion}
                          onChange={(e) => {
                            const newPaquetes = [...cotizacionData.paquetes];
                            newPaquetes[i].duracion = e.target.value;
                            setCotizacionData({ ...cotizacionData, paquetes: newPaquetes });
                          }}
                          className="w-full bg-white border border-organic-border rounded-lg px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Descripción"
                        value={p.descripcion}
                        onChange={(e) => {
                          const newPaquetes = [...cotizacionData.paquetes];
                          newPaquetes[i].descripcion = e.target.value;
                          setCotizacionData({ ...cotizacionData, paquetes: newPaquetes });
                        }}
                        className="w-full bg-white border border-organic-border rounded-lg px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                      />
                    </div>
                  ))}
                  <button
                    onClick={() => setCotizacionData({ ...cotizacionData, paquetes: [...cotizacionData.paquetes, { nombre: '', precio: '', descripcion: '', duracion: '' }] })}
                    className="w-full py-2 rounded-xl text-xs font-bold text-organic-olive border border-dashed border-organic-olive/30 hover:bg-organic-olive/5 transition-colors"
                  >
                    + Agregar paquete
                  </button>
                </div>
              )}

              {cotizacionData.tipo === 'unico' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Precio (MXN)</label>
                    <input
                      type="number"
                      value={cotizacionData.precio_unico}
                      onChange={(e) => setCotizacionData({ ...cotizacionData, precio_unico: e.target.value })}
                      className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                      placeholder="5000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Descripción del servicio</label>
                    <textarea
                      value={cotizacionData.descripcion_unico}
                      onChange={(e) => setCotizacionData({ ...cotizacionData, descripcion_unico: e.target.value })}
                      rows={3}
                      className="w-full bg-organic-card border border-organic-border rounded-xl px-3 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none resize-none"
                      placeholder="Describe el servicio incluido..."
                    />
                  </div>
                </div>
              )}

              <div className="bg-organic-card border border-organic-border rounded-xl p-3">
                <p className="text-xs font-bold text-organic-text mb-2">Incluye (todos los paquetes):</p>
                <ul className="space-y-1">
                  {cotizacionData.incluye.map((item, i) => (
                    <li key={i} className="text-xs text-organic-muted flex items-center gap-1">
                      <Check size={12} strokeWidth={1.75} className="text-organic-settled" /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={handleEnviarCotizacion}
                disabled={enviando}
                className="w-full bg-organic-olive text-white font-bold py-3 rounded-xl text-sm hover:bg-organic-oliveHover transition-colors disabled:opacity-50"
              >
                {enviando ? 'Enviando...' : 'Enviar Cotización'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Formulario Inicial (solo cliente, si no se ha enviado) */}
      {rol === 'cliente' && activeId && conversacionActiva && !conversacionActiva.formulario_enviado && (
        <div className="fixed bottom-36 md:bottom-20 right-4 z-40">
          <button
            onClick={() => setMostrarFormulario(true)}
            className="bg-organic-olive text-white font-bold px-4 py-3 rounded-xl text-sm shadow-elevated hover:bg-organic-oliveHover transition-colors flex items-center gap-2"
          >
            <Plus size={16} strokeWidth={1.75} /> Llenar formulario de evento
          </button>
        </div>
      )}
    </main>
  );
}
