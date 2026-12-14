'use client';

import Link from 'next/link';
import { formatMXN, formatDateLocal, formatTime, formatPhone, formatLocationName } from '@/lib/utils';
import { Calendar, Clock, MapPin, Phone } from 'lucide-react';

export default function EventoCard({ evento }: { evento: any }) {
  const isLiquidado = evento.saldo_liquidar <= 0 && evento.estado !== 'CANCELADO';
  const isCancelado = evento.estado === 'CANCELADO';
  const isReprogramado = evento.estado === 'REPROGRAMADO';

  const statusColor = isCancelado ? 'bg-organic-cancelledSoft text-organic-cancelled' :
    isLiquidado ? 'bg-organic-settledSoft text-organic-settled' :
    isReprogramado ? 'bg-organic-rescheduledSoft text-organic-rescheduled' :
    'bg-organic-rescheduledSoft text-organic-rescheduled';

  const statusText = isCancelado ? 'Cancelado' : isLiquidado ? 'Liquidado' : isReprogramado ? 'Reprogramado' : 'Pendiente';

  return (
    <div className="bg-white border border-organic-border rounded-2xl p-4 sm:p-5 shadow-organic hover:shadow-elevated transition-all">
      <div className="flex justify-between items-start gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-organic-text break-words">{evento.cliente_nombre}</h3>
          <p className="text-sm text-organic-olive font-medium">{evento.tipo_evento}</p>
        </div>
        <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${statusColor}`}>
          {statusText}
        </span>
      </div>

      <div className="space-y-2 text-sm text-organic-muted">
        <p className="flex items-center gap-2">
          <Calendar size={14} strokeWidth={1.75} />
          {formatDateLocal(evento.fecha_evento)}
        </p>
        <p className="flex items-center gap-2">
          <Clock size={14} strokeWidth={1.75} />
          {formatTime(evento.hora_inicio)} - {formatTime(evento.hora_fin)}
        </p>
        <p className="flex items-center gap-2">
          <MapPin size={14} strokeWidth={1.75} />
          {formatLocationName(evento.lugar_url)}
        </p>
        <p className="flex items-center gap-2">
          <Phone size={14} strokeWidth={1.75} />
          {formatPhone(evento.cliente_telefono)}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-organic-border flex flex-wrap justify-between items-center gap-3">
        <div>
          <p className="text-xs text-organic-muted">Saldo pendiente</p>
          <p className={`text-lg font-bold tabular-nums ${isLiquidado ? 'text-organic-settled' : 'text-organic-cancelled'}`}>
            {formatMXN(evento.saldo_liquidar)}
          </p>
        </div>
        <Link href={`/eventos/${evento._id}`} className="min-h-[44px] inline-flex items-center text-organic-olive font-bold text-sm hover:underline">
          Ver detalles →
        </Link>
      </div>
    </div>
  );
}
