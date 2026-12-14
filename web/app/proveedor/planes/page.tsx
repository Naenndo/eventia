'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Check, Lock, Sparkles, TrendingUp, ShieldCheck, CreditCard, Calendar, Wallet, Crown, Zap } from 'lucide-react';
import { PLAN_CONFIG, getPlanConfig, tienePermiso } from '@/lib/plans';
import Header from '@/components/layout/Header';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

export default function PlanesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const planActual = (session?.user as any)?.plan || 'BASICO';
  const [planSeleccionado, setPlanSeleccionado] = useState(planActual);
  const [procesando, setProcesando] = useState(false);

  const planes = Object.values(PLAN_CONFIG);

  const handleUpgrade = async (planId: string) => {
    if (planId === planActual) return;
    setProcesando(true);
    try {
      // Aquí se integraría Stripe/Mercado Pago
      alert(`Redirigiendo a pago para plan ${planId}...`);
      // Después del pago exitoso, actualizar el plan del usuario
    } catch (error) {
      console.error('Error al procesar upgrade:', error);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20">
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-editorial font-bold text-organic-text mb-3">
            Planes y Suscripciones
          </h1>
          <p className="text-organic-muted text-lg max-w-2xl mx-auto">
            Elige el plan que mejor se adapte a tu negocio. A mayor plan, menor comisión y más herramientas.
          </p>
        </div>

        {/* Plan actual */}
        <div className="bg-organic-card border border-organic-border rounded-2xl p-4 mb-8 text-center">
          <p className="text-sm text-organic-muted">Tu plan actual:</p>
          <p className="text-xl font-bold text-organic-olive">
            {PLAN_CONFIG[planActual as keyof typeof PLAN_CONFIG]?.nombre || 'Plan Básico'}
          </p>
          <p className="text-xs text-organic-muted mt-1">
            Comisión por evento: {((PLAN_CONFIG[planActual as keyof typeof PLAN_CONFIG]?.comisionPorcentaje || 0.05) * 100).toFixed(0)}%
          </p>
        </div>

        {/* Comparativa de planes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {planes.map((plan) => {
            const esActual = plan.id === planActual;
            const esSeleccionado = plan.id === planSeleccionado;
            const esPro = plan.id === 'PRO';

            return (
              <Card
                key={plan.id}
                className={`p-5 sm:p-6 relative w-full transition-all cursor-pointer ${
                  esSeleccionado ? 'ring-2 ring-organic-olive shadow-elevated' : ''
                } ${esPro ? 'border-organic-olive/30' : ''}`}
                onClick={() => setPlanSeleccionado(plan.id)}
              >
                {esPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-organic-olive text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Crown size={12} strokeWidth={1.75} />
                    Recomendado
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-editorial font-bold text-organic-text mb-1">{plan.nombre}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-organic-olive tabular-nums">${plan.precioMensual}</span>
                    <span className="text-sm text-organic-muted">MXN/mes</span>
                  </div>
                  <p className="text-xs text-organic-muted mt-2">
                    Comisión: {(plan.comisionPorcentaje * 100).toFixed(0)}% por evento
                  </p>
                </div>

                {/* Permisos */}
                <div className="space-y-3 mb-6">
                  <PermisoItem label="Perfil público" activo={true} />
                  <PermisoItem label={`Galería (${plan.maxFotosGaleria} fotos)`} activo={true} />
                  <PermisoItem label="Chat con clientes" activo={true} />
                  <PermisoItem label="Cotizaciones" activo={true} />
                  <PermisoItem label="Agenda (calendario)" activo={plan.permisos.accesoAgenda} />
                  <PermisoItem label="Eventos externos" activo={plan.permisos.crearEventosExternos} />
                  <PermisoItem label="Recibos PDF" activo={plan.permisos.recibosPdf} />
                  <PermisoItem label="Finanzas" activo={plan.permisos.accesoFinanzas} />
                  <PermisoItem label="Cotizador IA" activo={plan.permisos.cotizadorIA} />
                  <PermisoItem label="Gestor Setlist MP3" activo={plan.permisos.gestorSetlist} />
                  <PermisoItem label="Destacado en búsqueda" activo={plan.destacadoEnBusqueda} />
                </div>

                {/* Botón de acción */}
                {esActual ? (
                  <Button variant="secondary" size="lg" className="w-full" disabled>
                    <Check size={18} strokeWidth={1.75} className="mr-2" />
                    Plan Actual
                  </Button>
                ) : plan.precioMensual === 0 ? (
                  <Button variant="secondary" size="lg" className="w-full" disabled>
                    Plan Gratuito
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={procesando}
                  >
                    {procesando ? 'Procesando...' : `Actualizar a ${plan.nombre}`}
                  </Button>
                )}
              </Card>
            );
          })}
        </div>

        {/* Comparativa de comisiones */}
        <div className="mt-10 bg-organic-card border border-organic-border rounded-2xl p-5 sm:p-6">
          <h3 className="text-lg font-editorial font-bold text-organic-text mb-4">Comparativa de Comisiones</h3>
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-organic-border">
                  <th className="text-left py-3 px-4 text-organic-muted font-semibold">Concepto</th>
                  <th className="text-center py-3 px-4 text-organic-muted font-semibold">Básico (5%)</th>
                  <th className="text-center py-3 px-4 text-organic-muted font-semibold">Esencial (2%)</th>
                  <th className="text-center py-3 px-4 text-organic-muted font-semibold">Pro (2%)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-organic-border/50">
                  <td className="py-3 px-4 text-organic-text">Evento de $10,000 MXN</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-cancelled">$500</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-rescheduled">$200</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-settled">$200</td>
                </tr>
                <tr className="border-b border-organic-border/50">
                  <td className="py-3 px-4 text-organic-text">Evento de $20,000 MXN</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-cancelled">$1,000</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-rescheduled">$400</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-settled">$400</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-organic-text">Evento de $50,000 MXN</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-cancelled">$2,500</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-rescheduled">$1,000</td>
                  <td className="py-3 px-4 text-center tabular-nums text-organic-settled">$1,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-10 space-y-4">
          <h3 className="text-lg font-editorial font-bold text-organic-text">Preguntas Frecuentes</h3>
          <div className="bg-organic-card border border-organic-border rounded-2xl p-5">
            <p className="font-bold text-organic-text mb-2">¿Puedo cambiar de plan en cualquier momento?</p>
            <p className="text-sm text-organic-muted">Sí, puedes actualizar o degradar tu plan en cualquier momento. Los cambios se aplican en el siguiente ciclo de facturación.</p>
          </div>
          <div className="bg-organic-card border border-organic-border rounded-2xl p-5">
            <p className="font-bold text-organic-text mb-2">¿Qué pasa si cancelo mi suscripción?</p>
            <p className="text-sm text-organic-muted">Tu plan se degrada automáticamente al Plan Básico al final del periodo pagado. No pierdes tus datos, solo las funciones premium.</p>
          </div>
          <div className="bg-organic-card border border-organic-border rounded-2xl p-5">
            <p className="font-bold text-organic-text mb-2">¿La comisión se cobra por evento o por mes?</p>
            <p className="text-sm text-organic-muted">La comisión se cobra únicamente cuando un evento se cierra exitosamente a través de la plataforma. No hay comisión por eventos que no se concretan.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

function PermisoItem({ label, activo }: { label: string; activo: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {activo ? (
        <Check size={16} strokeWidth={1.75} className="text-organic-settled flex-shrink-0" />
      ) : (
        <Lock size={16} strokeWidth={1.75} className="text-organic-muted flex-shrink-0" />
      )}
      <span className={`text-sm ${activo ? 'text-organic-text' : 'text-organic-muted line-through'}`}>
        {label}
      </span>
    </div>
  );
}
