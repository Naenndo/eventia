import mongoose from 'mongoose';

const SuscripcionSchema = new mongoose.Schema({
  proveedor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  plan: { type: String, enum: ['BASICO', 'ESENCIAL', 'PRO'], required: true },
  fecha_inicio: { type: Date, required: true },
  fecha_fin: { type: Date, required: true },
  estado: { type: String, enum: ['activa', 'cancelada', 'expirada'], default: 'activa' },
  monto: { type: Number, required: true },
  metodo_pago: { type: String, default: 'stripe' },
  stripe_subscription_id: { type: String, default: '' }
}, { timestamps: true });

// Índice para búsquedas rápidas
SuscripcionSchema.index({ proveedor_id: 1, estado: 1 });

export default mongoose.models.Suscripcion || mongoose.model('Suscripcion', SuscripcionSchema);
