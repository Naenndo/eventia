'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatTime } from '@/lib/utils';

interface GoogleCalendarViewProps {
  eventos: Array<any>;
}

export default function GoogleCalendarView({ eventos }: GoogleCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const calendarDays = [];
  for (let i = 0; i < (firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1); i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(new Date(year, month, day));
  }

  return (
    <div className="bg-white p-3 sm:p-6 shadow-organic rounded-2xl border border-organic-border">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-editorial font-bold text-organic-text tracking-tight">
              {monthNames[month]} <span className="text-organic-olive">{year}</span>
            </h2>
            <button
              onClick={goToToday}
              className="min-h-[44px] sm:min-h-0 px-3 py-1 bg-organic-oliveSoft hover:bg-organic-olive/20 text-organic-olive rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border border-organic-olive/30"
            >
              Hoy
            </button>
          </div>
          <p className="text-xs text-organic-muted font-semibold tracking-wider uppercase mt-0.5 hidden sm:block">Vista Mensual Interactiva</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={prevMonth}
            className="flex-1 sm:flex-none min-h-[44px] bg-organic-card hover:bg-organic-border text-organic-text px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border border-organic-border transition-all"
          >
            ← Mes Ant.
          </button>
          <button
            onClick={nextMonth}
            className="flex-1 sm:flex-none min-h-[44px] bg-organic-card hover:bg-organic-border text-organic-text px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border border-organic-border transition-all"
          >
            Mes Sig. →
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
      <div className="min-w-[560px] sm:min-w-0">
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-organic-muted uppercase tracking-widest mb-3">
        <div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div><div>Dom</div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="h-28 sm:h-32 bg-organic-bg/40 rounded-2xl border border-transparent"></div>;
          }

          const dateString = date.toISOString().split('T')[0];
          const eventosDelDia = eventos.filter((ev: any) => {
            if (!ev.fecha_evento) return false;
            const evDate = new Date(ev.fecha_evento).toISOString().split('T')[0];
            return evDate === dateString;
          }).sort((a: any, b: any) => {
            const horaA = a.hora_inicio || '00:00';
            const horaB = b.hora_inicio || '00:00';
            return horaA.localeCompare(horaB);
          });

          const isToday = new Date().toISOString().split('T')[0] === dateString;

          return (
            <div
              key={`day-${date.getDate()}`}
              className={`h-28 sm:h-32 bg-organic-card rounded-2xl p-2 border overflow-y-auto flex flex-col justify-between transition-all hover:border-organic-olive/40 ${
                isToday ? 'border-organic-olive ring-2 ring-organic-olive/20 shadow-md' : 'border-organic-border'
              }`}
            >
              <div className="flex justify-between items-center text-xs font-semibold text-organic-text/70 px-1">
                <span className={isToday ? 'bg-organic-olive text-white w-6 h-6 rounded-full flex items-center justify-center font-bold' : ''}>
                  {date.getDate()}
                </span>
                {eventosDelDia.length > 0 && (
                  <span className="text-[10px] bg-organic-border text-organic-olive px-2 py-0.5 rounded-full font-bold">
                    {eventosDelDia.length}
                  </span>
                )}
              </div>

              <div className="space-y-1 mt-1 overflow-y-auto pr-1">
                {eventosDelDia.map((ev: any) => {
                  const isLiquidado = ev.saldo_liquidar <= 0 && ev.estado !== 'CANCELADO';
                  const isCancelado = ev.estado === 'CANCELADO';
                  
                  let badgeColor = 'bg-organic-oliveSoft text-organic-olive border-organic-olive/30';
                  if (isCancelado) badgeColor = 'bg-organic-border text-organic-muted border-organic-border line-through';
                  else if (isLiquidado) badgeColor = 'bg-organic-settledSoft text-organic-settled border-organic-settledSoft';
                  
                  return (
                    <Link
                      key={ev._id}
                      href={`/eventos/${ev._id}`}
                      className={`block text-[10px] px-1.5 py-1 rounded-md border truncate font-medium hover:opacity-80 transition-opacity ${badgeColor}`}
                      title={`${ev.cliente_nombre} - ${ev.tipo_evento} (${formatTime(ev.hora_inicio)})`}
                    >
                      <span className="font-black opacity-80">{formatTime(ev.hora_inicio)}</span> {ev.cliente_nombre}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      </div>
      </div>
    </div>
  );
}
