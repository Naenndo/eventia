import mongoose from 'mongoose';

const PagoSchema = new mongoose.Schema({
  evento_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Evento', required: true },
  cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  proveedor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  monto: { type: Number, required: true },
  tipo: { type: String, enum: ['anticipo', 'pago_final', 'reembolso'], required: true },
  estado: { type: String, enum: ['pendiente', 'completado', 'fallido', 'reembolsado'], default: 'pendiente' },
  metodo: { type: String, enum: ['stripe', 'mercadopago', 'transferencia'], required: true },
  transaccion_id: { type: String, default: '' },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

// Índice para búsquedas rápidas
PagoSchema.index({ evento_id: 1 });
PagoSchema.index({ proveedor_id: 1, fecha: -1 });
PagoSchema.index({ cliente_id: 1, fecha: -1 });

export default mongoose.models.Pago || mongoose.model('Pago', PagoSchema);
