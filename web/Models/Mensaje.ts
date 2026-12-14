import mongoose from 'mongoose';

const MensajeSchema = new mongoose.Schema({
  conversacion_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversacion', required: true },
  remitente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  destinatario_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  tipo: { 
    type: String, 
    enum: ['texto', 'formulario_inicial', 'cotizacion', 'disponibilidad', 'sistema'],
    default: 'texto'
  },
  contenido: { type: String, required: true },
  formulario: {
    tipo_evento: String,
    fecha: String,
    hora_inicio: String,
    hora_fin: String,
    duracion_servicio: String,
    ubicacion: String,
    notas: String
  },
  cotizacion: {
    paquetes: [{
      nombre: String,
      precio: Number,
      descripcion: String,
      duracion: String
    }],
    precio_unico: Number,
    descripcion_unico: String,
    incluye: [String],
    extras: [{ nombre: String, precio: Number }],
    valida_hasta: Date
  },
  disponibilidad: {
    disponible: Boolean,
    mensaje: String,
    fecha_alternativa: String
  },
  leido: { type: Boolean, default: false },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.models.Mensaje || mongoose.model('Mensaje', MensajeSchema);
