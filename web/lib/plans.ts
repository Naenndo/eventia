export type PlanType = 'BASICO' | 'ESENCIAL' | 'PRO';

export interface PlanDefinition {
  id: PlanType;
  nombre: string;
  precioMensual: number;
  comisionPorcentaje: number;
  maxFotosGaleria: number;
  destacadoEnBusqueda: boolean;
  permisos: {
    accesoAgenda: boolean;
    crearEventosExternos: boolean;
    accesoFinanzas: boolean;
    recibosPdf: boolean;
    cotizadorIA: boolean;
    gestorSetlist: boolean;
  };
}

export const PLAN_CONFIG: Record<PlanType, PlanDefinition> = {
  BASICO: {
    id: 'BASICO',
    nombre: 'Plan Básico',
    precioMensual: 0,
    comisionPorcentaje: 0.05,
    maxFotosGaleria: 3,
    destacadoEnBusqueda: false,
    permisos: {
      accesoAgenda: false,
      crearEventosExternos: false,
      accesoFinanzas: false,
      recibosPdf: false,
      cotizadorIA: false,
      gestorSetlist: false,
    },
  },
  ESENCIAL: {
    id: 'ESENCIAL',
    nombre: 'Plan Esencial',
    precioMensual: 299,
    comisionPorcentaje: 0.02,
    maxFotosGaleria: 20,
    destacadoEnBusqueda: false,
    permisos: {
      accesoAgenda: true,
      crearEventosExternos: true,
      accesoFinanzas: false,
      recibosPdf: true,
      cotizadorIA: false,
      gestorSetlist: false,
    },
  },
  PRO: {
    id: 'PRO',
    nombre: 'Plan Pro',
    precioMensual: 549,
    comisionPorcentaje: 0.02,
    maxFotosGaleria: 50,
    destacadoEnBusqueda: true,
    permisos: {
      accesoAgenda: true,
      crearEventosExternos: true,
      accesoFinanzas: true,
      recibosPdf: true,
      cotizadorIA: true,
      gestorSetlist: true,
    },
  },
};

export function getPlanConfig(plan: PlanType): PlanDefinition {
  return PLAN_CONFIG[plan] || PLAN_CONFIG.BASICO;
}

export function tienePermiso(plan: PlanType, permiso: keyof PlanDefinition['permisos']): boolean {
  const config = getPlanConfig(plan);
  return config.permisos[permiso];
}

export function getComision(plan: PlanType, montoTotal: number): number {
  const config = getPlanConfig(plan);
  return Math.round(montoTotal * config.comisionPorcentaje);
}

export function getGananciaProveedor(plan: PlanType, montoTotal: number): number {
  const config = getPlanConfig(plan);
  const comision = Math.round(montoTotal * config.comisionPorcentaje);
  return montoTotal - comision;
}
