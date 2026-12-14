'use client';

import { useState } from 'react';
import { Calendar, Clock, MapPin, Music, Check, ChevronRight, ChevronLeft, AlertTriangle, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Header from '@/components/layout/Header';

const mockPaquetes = [
  { id: '1', nombre: 'Ceremonia (30 min)', precio: 1800, duracion: 30 },
  { id: '2', nombre: 'Cóctel (1 hora)', precio: 3000, duracion: 60 },
  { id: '3', nombre: 'Ceremonia + Recepción (2 horas)', precio: 5000, duracion: 120 },
  { id: '4', nombre: 'Evento Completo (3 horas)', precio: 7000, duracion: 180 },
];

export default function ContratarPage() {
  const [paso, setPaso] = useState(1);
  const [formData, setFormData] = useState({
    fecha: '',
    horaInicio: '',
    horaFin: '',
    tipoEvento: 'Boda',
    lugar: '',
    codigoVestimenta: false,
    detalleVestimenta: '',
    paqueteId: '2',
    cancionesExtra: 0,
    cambioEscenario: false,
    horasEspera: 0,
    esForaneo: false,
    notas: '',
  });

  const paqueteSeleccionado = mockPaquetes.find((p) => p.id === formData.paqueteId);

  // Cálculos
  const precioBase = paqueteSeleccionado?.precio || 0;
  const cancionesExtraCosto = formData.cancionesExtra * 300;
  const cambioEscenarioCosto = formData.cambioEscenario ? 500 : 0;
  const esperaCosto = formData.horasEspera * 500;
  const foraneoCosto = formData.esForaneo ? 3000 + 1200 + 1500 : 0;
  const subtotal = precioBase + cancionesExtraCosto + cambioEscenarioCosto + esperaCosto + foraneoCosto;
  const anticipo = Math.ceil(subtotal * 0.5);
  const saldo = subtotal - anticipo;

  // Validación de empalme (mock)
  const tieneEmpalme = false;

  const pasos = [
    { numero: 1, titulo: 'Detalles del Evento' },
    { numero: 2, titulo: 'Resumen Financiero' },
    { numero: 3, titulo: 'Pago y Confirmación' },
  ];

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-8">
        {/* Stepper */}
        <div className="flex items-center justify-center mb-8">
          {pasos.map((p, i) => (
            <div key={p.numero} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  paso >= p.numero
                    ? 'bg-[#556B2F] text-white'
                    : 'bg-[#F9F7F2] text-[#6E6A63] border border-[#E5E1D8]'
                }`}
              >
                {paso > p.numero ? <Check size={18} strokeWidth={1.75} /> : p.numero}
              </div>
              <span className={`ml-2 text-sm font-semibold hidden sm:block ${paso >= p.numero ? 'text-[#2C2C2C]' : 'text-[#6E6A63]'}`}>
                {p.titulo}
              </span>
              {i < pasos.length - 1 && (
                <div className={`w-6 sm:w-24 h-0.5 mx-2 sm:mx-3 ${paso > p.numero ? 'bg-[#556B2F]' : 'bg-[#E5E1D8]'}`} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Paso 1: Detalles del Evento */}
          {paso === 1 && (
            <motion.div
              key="paso1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-6 sm:p-8">
                <h2 className="text-2xl font-serif font-bold text-[#2C2C2C] mb-6">Detalles del Evento</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                      <Calendar size={14} strokeWidth={1.75} className="inline mr-1" /> Fecha del evento
                    </label>
                    <input
                      type="date"
                      value={formData.fecha}
                      onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                      className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                      Tipo de evento
                    </label>
                    <select
                      value={formData.tipoEvento}
                      onChange={(e) => setFormData({ ...formData, tipoEvento: e.target.value })}
                      className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm"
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
                    <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                      <Clock size={14} strokeWidth={1.75} className="inline mr-1" /> Hora inicio
                    </label>
                    <input
                      type="time"
                      value={formData.horaInicio}
                      onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                      className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                      <Clock size={14} strokeWidth={1.75} className="inline mr-1" /> Hora fin
                    </label>
                    <input
                      type="time"
                      value={formData.horaFin}
                      onChange={(e) => setFormData({ ...formData, horaFin: e.target.value })}
                      className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                    <MapPin size={14} strokeWidth={1.75} className="inline mr-1" /> Ubicación (Google Maps)
                  </label>
                  <input
                    type="url"
                    value={formData.lugar}
                    onChange={(e) => setFormData({ ...formData, lugar: e.target.value })}
                    className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm"
                    placeholder="https://maps.google.com/..."
                  />
                </div>

                {/* Validación de empalme */}
                {tieneEmpalme && (
                  <div className="bg-[#F6E6E6] border border-[#8C3B3B]/20 rounded-xl p-4 mb-6 flex items-start gap-3">
                    <AlertTriangle size={20} strokeWidth={1.75} className="text-[#8C3B3B] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-[#8C3B3B]">Conflicto de horario</p>
                      <p className="text-xs text-[#8C3B3B]/80">Este horario se empalma con otro evento (margen de 1.5 horas requerido)</p>
                    </div>
                  </div>
                )}

                {/* Paquete */}
                <div className="mb-6">
                  <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-3">Paquete seleccionado</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {mockPaquetes.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setFormData({ ...formData, paqueteId: p.id })}
                        className={`border rounded-xl p-3 text-center transition-all ${
                          formData.paqueteId === p.id
                            ? 'border-[#556B2F] bg-[#E8F0E9]'
                            : 'border-[#E5E1D8] hover:border-[#556B2F]/50'
                        }`}
                      >
                        <p className="text-sm font-bold text-[#2C2C2C]">{p.nombre}</p>
                        <p className="text-lg font-bold text-[#556B2F] tabular-nums">${p.precio.toLocaleString('es-MX')}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Código de vestimenta */}
                <div className="mb-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.codigoVestimenta}
                      onChange={(e) => setFormData({ ...formData, codigoVestimenta: e.target.checked })}
                      className="w-4 h-4 rounded border-[#E5E1D8] text-[#556B2F] focus:ring-[#556B2F]"
                    />
                    <span className="text-sm text-[#2C2C2C]">Código de vestimenta</span>
                  </label>
                  {formData.codigoVestimenta && (
                    <input
                      type="text"
                      value={formData.detalleVestimenta}
                      onChange={(e) => setFormData({ ...formData, detalleVestimenta: e.target.value })}
                      className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm mt-2"
                      placeholder="Ej: Formal, Casual elegante..."
                    />
                  )}
                </div>

                {/* Adicionales */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-[#2C2C2C] mb-3">Adicionales</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#2C2C2C]">Canciones extra ($300 c/u)</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setFormData({ ...formData, cancionesExtra: Math.max(0, formData.cancionesExtra - 1) })}
                          className="w-11 h-11 sm:w-8 sm:h-8 rounded-lg bg-[#F9F7F2] border border-[#E5E1D8] flex items-center justify-center text-[#2C2C2C]"
                        >-</button>
                        <span className="w-10 sm:w-8 text-center font-bold tabular-nums">{formData.cancionesExtra}</span>
                        <button
                          onClick={() => setFormData({ ...formData, cancionesExtra: formData.cancionesExtra + 1 })}
                          className="w-11 h-11 sm:w-8 sm:h-8 rounded-lg bg-[#F9F7F2] border border-[#E5E1D8] flex items-center justify-center text-[#2C2C2C]"
                        >+</button>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.cambioEscenario}
                        onChange={(e) => setFormData({ ...formData, cambioEscenario: e.target.checked })}
                        className="w-4 h-4 rounded border-[#E5E1D8] text-[#556B2F] focus:ring-[#556B2F]"
                      />
                      <span className="text-sm text-[#2C2C2C]">Cambio de escenario (+$500 MXN)</span>
                    </label>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#2C2C2C]">Horas de espera</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setFormData({ ...formData, horasEspera: Math.max(0, formData.horasEspera - 1) })}
                          className="w-11 h-11 sm:w-8 sm:h-8 rounded-lg bg-[#F9F7F2] border border-[#E5E1D8] flex items-center justify-center text-[#2C2C2C]"
                        >-</button>
                        <span className="w-10 sm:w-8 text-center font-bold tabular-nums">{formData.horasEspera}</span>
                        <button
                          onClick={() => setFormData({ ...formData, horasEspera: formData.horasEspera + 1 })}
                          className="w-11 h-11 sm:w-8 sm:h-8 rounded-lg bg-[#F9F7F2] border border-[#E5E1D8] flex items-center justify-center text-[#2C2C2C]"
                        >+</button>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.esForaneo}
                        onChange={(e) => setFormData({ ...formData, esForaneo: e.target.checked })}
                        className="w-4 h-4 rounded border-[#E5E1D8] text-[#556B2F] focus:ring-[#556B2F]"
                      />
                      <span className="text-sm text-[#2C2C2C]">Evento fuera de Culiacán (viáticos + hotel)</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto" onClick={() => setPaso(2)}>
                    Siguiente <ChevronRight size={18} strokeWidth={1.75} className="ml-2" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Paso 2: Resumen Financiero */}
          {paso === 2 && (
            <motion.div
              key="paso2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-6 sm:p-8">
                <h2 className="text-2xl font-serif font-bold text-[#2C2C2C] mb-6">Resumen Financiero</h2>

                <div className="bg-[#F9F7F2] rounded-xl p-4 mb-6">
                  <h3 className="text-sm font-bold text-[#2C2C2C] mb-3">Desglose de conceptos</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#6E6A63]">Paquete seleccionado</span>
                      <span className="font-bold text-[#2C2C2C] tabular-nums">${precioBase.toLocaleString('es-MX')} MXN</span>
                    </div>
                    {formData.cancionesExtra > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">Canciones extra ({formData.cancionesExtra} × $300)</span>
                        <span className="font-bold text-[#2C2C2C] tabular-nums">${cancionesExtraCosto.toLocaleString('es-MX')} MXN</span>
                      </div>
                    )}
                    {formData.cambioEscenario && (
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">Cambio de escenario</span>
                        <span className="font-bold text-[#2C2C2C] tabular-nums">${cambioEscenarioCosto.toLocaleString('es-MX')} MXN</span>
                      </div>
                    )}
                    {formData.horasEspera > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">Horas de espera ({formData.horasEspera} × $500)</span>
                        <span className="font-bold text-[#2C2C2C] tabular-nums">${esperaCosto.toLocaleString('es-MX')} MXN</span>
                      </div>
                    )}
                    {formData.esForaneo && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#6E6A63]">Servicio foráneo (3 hrs × $3,000)</span>
                          <span className="font-bold text-[#2C2C2C] tabular-nums">$9,000 MXN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6E6A63]">Viáticos</span>
                          <span className="font-bold text-[#2C2C2C] tabular-nums">$1,200 MXN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6E6A63]">Hotel</span>
                          <span className="font-bold text-[#2C2C2C] tabular-nums">$1,500 MXN</span>
                        </div>
                      </>
                    )}
                    <div className="border-t border-[#E5E1D8] pt-2 mt-2 flex justify-between">
                      <span className="font-bold text-[#2C2C2C]">Total</span>
                      <span className="font-bold text-[#556B2F] text-lg tabular-nums">${subtotal.toLocaleString('es-MX')} MXN</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#E8F0E9] rounded-xl p-4 mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-bold text-[#2E5A36]">Anticipo requerido (50%)</span>
                    <span className="text-sm font-bold text-[#2E5A36] tabular-nums">${anticipo.toLocaleString('es-MX')} MXN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#2E5A36]">Saldo restante</span>
                    <span className="text-sm text-[#2E5A36] tabular-nums">${saldo.toLocaleString('es-MX')} MXN</span>
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto" onClick={() => setPaso(1)}>
                    <ChevronLeft size={18} strokeWidth={1.75} className="mr-2" /> Anterior
                  </Button>
                  <Button variant="primary" size="lg" className="w-full sm:w-auto" onClick={() => setPaso(3)}>
                    Siguiente <ChevronRight size={18} strokeWidth={1.75} className="ml-2" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Paso 3: Pago y Confirmación */}
          {paso === 3 && (
            <motion.div
              key="paso3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-6 sm:p-8">
                <h2 className="text-2xl font-serif font-bold text-[#2C2C2C] mb-6">Pago y Confirmación</h2>

                <div className="bg-[#F9F7F2] rounded-xl p-4 mb-6 text-center">
                  <p className="text-sm text-[#6E6A63] mb-1">Total a pagar (anticipo)</p>
                  <p className="text-3xl font-bold text-[#556B2F] tabular-nums">${anticipo.toLocaleString('es-MX')} MXN</p>
                </div>

                {/* Formulario de pago (mock) */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                      <CreditCard size={14} strokeWidth={1.75} className="inline mr-1" /> Número de tarjeta
                    </label>
                    <input
                      type="text"
                      className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm"
                      placeholder="4242 4242 4242 4242"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">Fecha de expiración</label>
                      <input type="text" className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm" placeholder="MM/AA" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">CVC</label>
                      <input type="text" className="w-full ig-input min-h-[44px] px-3 py-2.5 sm:py-2 text-sm" placeholder="123" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto" onClick={() => setPaso(2)}>
                    <ChevronLeft size={18} strokeWidth={1.75} className="mr-2" /> Anterior
                  </Button>
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    <CreditCard size={18} strokeWidth={1.75} className="mr-2" /> Pagar Anticipo
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
