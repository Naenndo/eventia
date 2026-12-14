import mongoose from 'mongoose';

const ReseñaSchema = new mongoose.Schema({
  evento_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Evento', required: true },
  cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  proveedor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  calificacion: { type: Number, required: true, min: 1, max: 5 },
  comentario: { type: String, required: true, minLength: 10 },
  fotos: [{ type: String }],
  verificada: { type: Boolean, default: true },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

// Índice para búsquedas rápidas
ReseñaSchema.index({ proveedor_id: 1, fecha: -1 });
ReseñaSchema.index({ evento_id: 1 }, { unique: true });

export default mongoose.models.Reseña || mongoose.model('Reseña', ReseñaSchema);
