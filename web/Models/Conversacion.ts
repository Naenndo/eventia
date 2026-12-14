import mongoose from 'mongoose';

const ConversacionSchema = new mongoose.Schema({
  proveedor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  evento_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Evento', default: null },
  estado: { 
    type: String, 
    enum: ['activa', 'cotizacion_enviada', 'anticipo_pagado', 'evento_agendado', 'completado', 'cerrada'],
    default: 'activa'
  },
  ultimo_mensaje: { type: Date, default: Date.now },
  no_leidos_proveedor: { type: Number, default: 0 },
  no_leidos_cliente: { type: Number, default: 0 },
  formulario_enviado: { type: Boolean, default: false },
  cotizacion_aceptada: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.models.Conversacion || mongoose.model('Conversacion', ConversacionSchema);
