import mongoose from 'mongoose';

const FavoritoSchema = new mongoose.Schema({
  cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  proveedor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

// Índice compuesto para evitar duplicados
FavoritoSchema.index({ cliente_id: 1, proveedor_id: 1 }, { unique: true });

export default mongoose.models.Favorito || mongoose.model('Favorito', FavoritoSchema);
