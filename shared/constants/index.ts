export const TARIFAS = {
  culiacan: {
    '30min': 1800,
    '1hr': 3000,
    'horaExtra': 2000,
  },
  foraneo: {
    'servicioPorHora': 3000,
    'viaticos': 1200,
    'hotel': 1500,
    'esperaPorHora': 500,
  },
  extras: {
    'cancionExtra': 300,
    'cambioEscenario': 500,
    'horaEspera': 500,
  }
};

export const PLANES = {
  BASICO: { precio: 0, comision: 0.15, maxFotos: 3, nombre: 'Plan Básico' },
  ESENCIAL: { precio: 299, comision: 0.10, maxFotos: 20, nombre: 'Plan Esencial' },
  PRO: { precio: 549, comision: 0.06, maxFotos: 50, nombre: 'Plan Pro' },
};

export const GIROS = [
  { value: 'musico', label: 'Música en vivo' },
  { value: 'comida', label: 'Banquetes' },
  { value: 'decoracion', label: 'Decoración' },
  { value: 'fotografia', label: 'Fotografía' },
  { value: 'video', label: 'Video' },
  { value: 'animacion', label: 'Animación' },
  { value: 'flores', label: 'Floristería' },
  { value: 'pastel', label: 'Pastelería' },
  { value: 'transporte', label: 'Transporte' },
  { value: 'otro', label: 'Otro' },
];

export const CIUDADES = ['Culiacán', 'Mazatlán', 'Los Mochis'];

export const COLORES = {
  fondo: '#FDFBF7',
  tarjeta: '#F9F7F2',
  header: '#E2E4D5',
  borde: '#E5E1D8',
  texto: '#2C2C2C',
  muted: '#6E6A63',
  oliva: '#556B2F',
  olivaHover: '#435524',
  dorado: '#C69214',
  confirmado: '#2E5A36',
  confirmadoBg: '#E8F0E9',
  pendiente: '#8A6218',
  pendienteBg: '#F7F0DF',
  cancelado: '#8C3B3B',
  canceladoBg: '#F6E6E6',
};

export const FUENTES = {
  serif: 'Cormorant Garamond, Georgia, serif',
  sans: 'Plus Jakarta Sans, system-ui, sans-serif',
};
