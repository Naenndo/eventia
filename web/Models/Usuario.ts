import mongoose from 'mongoose';

const UsuarioSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  nombre: { type: String, required: true },
  rol: { 
    type: String, 
    enum: ['admin', 'proveedor', 'cliente'], 
    default: 'cliente',
    required: true
  },
  plan: {
    type: String,
    enum: ['BASICO', 'ESENCIAL', 'PRO'],
    default: 'BASICO'
  },
  // Campos de perfil (todos los roles)
  foto_perfil: { type: String, default: '' },
  telefono: { type: String, default: '' },
  ubicacion: {
    ciudad: { type: String, default: '' },
    estado: { type: String, default: '' }
  },
  fecha_registro: { type: Date, default: Date.now },
  // Campos específicos de proveedor
  nombre_negocio: { type: String, default: '' },
  giro: { 
    type: String, 
    enum: ['musico', 'comida', 'decoracion', 'fotografia', 'video', 'animacion', 'flores', 'pastel', 'transporte', 'otro'],
    default: 'otro'
  },
  descripcion: { type: String, default: '' },
  fotos_portafolio: [{ type: String }],
  videos: [{ type: String }],
  precio_desde: { type: Number, default: 0 },
  precio_hasta: { type: Number, default: 0 },
  zonas_cobertura: [{ type: String }],
  calificacion_promedio: { type: Number, default: 0 },
  total_reseñas: { type: Number, default: 0 },
  verificado: { type: Boolean, default: false },
  aprobado: { type: Boolean, default: true },
  disponible: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.models.Usuario || mongoose.model('Usuario', UsuarioSchema);
