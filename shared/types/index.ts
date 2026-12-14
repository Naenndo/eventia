export interface Usuario {
  _id: string;
  email: string;
  nombre: string;
  rol: 'admin' | 'proveedor' | 'cliente';
  plan: 'BASICO' | 'ESENCIAL' | 'PRO';
  foto_perfil: string;
  telefono: string;
  ubicacion: { ciudad: string; estado: string };
  fecha_registro: string;
}

export interface Evento {
  _id: string;
  numero_evento: string;
  cliente_nombre: string;
  cliente_telefono: string;
  tipo_evento: string;
  fecha_evento: string;
  hora_inicio: string;
  hora_fin: string;
  lugar_url: string;
  tiempo_servicio: string;
  codigo_vestimenta: boolean;
  detalle_vestimenta: string;
  peticion_cancion: boolean;
  detalle_cancion: string;
  estado: 'AGENDADO' | 'REPROGRAMADO' | 'CANCELADO';
  precio_original: number;
  anticipo_pagado: number;
  aplica_costo_reprogramacion: boolean;
  monto_reprogramacion: number;
  nuevo_precio_total: number;
  saldo_liquidar: number;
  proveedor_id: string;
  cliente_id: string;
  repertorio_setlist: Array<{ name: string; duration: number }>;
  notas: string;
}

export interface Conversacion {
  _id: string;
  proveedor_id: string | Usuario;
  cliente_id: string | Usuario;
  evento_id: string | null;
  estado: 'activa' | 'cotizacion_enviada' | 'anticipo_pagado' | 'evento_agendado' | 'completado' | 'cerrada';
  ultimo_mensaje: string;
  no_leidos_proveedor: number;
  no_leidos_cliente: number;
  formulario_enviado: boolean;
  cotizacion_aceptada: boolean;
}

export interface Mensaje {
  _id: string;
  conversacion_id: string;
  remitente_id: string;
  destinatario_id: string;
  tipo: 'texto' | 'formulario_inicial' | 'cotizacion' | 'disponibilidad' | 'sistema';
  contenido: string;
  formulario?: {
    tipo_evento: string;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
    duracion_servicio: string;
    ubicacion: string;
    notas: string;
  };
  cotizacion?: {
    paquetes: Array<{ nombre: string; precio: number; descripcion: string; duracion: string }>;
    precio_unico: number | null;
    descripcion_unico: string;
    incluye: string[];
    extras: Array<{ nombre: string; precio: number }>;
    valida_hasta: string;
  };
  disponibilidad?: {
    disponible: boolean;
    mensaje: string;
    fecha_alternativa: string;
  };
  leido: boolean;
  fecha: string;
}

export interface Proveedor {
  _id: string;
  nombre: string;
  nombre_negocio: string;
  giro: string;
  descripcion: string;
  foto_perfil: string;
  fotos_portafolio: string[];
  videos: string[];
  precio_desde: number;
  precio_hasta: number;
  zonas_cobertura: string[];
  calificacion_promedio: number;
  total_reseñas: number;
  verificado: boolean;
  disponible: boolean;
  ubicacion: { ciudad: string; estado: string };
  plan: 'BASICO' | 'ESENCIAL' | 'PRO';
}

export interface Reseña {
  _id: string;
  evento_id: string;
  cliente_id: string;
  proveedor_id: string;
  calificacion: number;
  comentario: string;
  fotos: string[];
  verificada: boolean;
  fecha: string;
}
