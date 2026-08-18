import React from 'react';
import Link from 'next/link';
import { TicketItem } from '@/types/ticket';
import { Badge } from '@/components/ui/Badge';
import { formatPKR } from '@/lib/utils/formatters';

export const TicketCard: React.FC<{ ticket: TicketItem }> = ({ ticket }) => {
  const isUsed = ticket.status === 'used';
  const isCancelled = ticket.status === 'cancelled' || ticket.status === 'refunded';

  const statusVariant = isUsed ? 'neutral' : isCancelled ? 'error' : 'success';
  const statusLabel = isUsed ? 'Checked In / Used' : isCancelled ? ticket.status : 'Active Pass';

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-card hover:shadow-card-hover overflow-hidden transition-all duration-300 flex flex-col md:flex-row">
      {/* Event Thumbnail */}
      <div className="relative w-full md:w-56 h-40 md:h-auto bg-surface-container shrink-0">
        <img
          src={ticket.eventImage || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=600&q=80'}
          alt={ticket.eventTitle}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3">
          <Badge variant={statusVariant} size="sm">
            {statusLabel}
          </Badge>
        </div>
      </div>

      {/* Ticket Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-lg text-on-surface line-clamp-1">{ticket.eventTitle}</h3>
            <span className="text-xs font-extrabold text-primary bg-primary/10 px-2.5 py-1 rounded-lg shrink-0">
              {ticket.tierName}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-on-surface-variant">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-outline">calendar_today</span>
              <span>{ticket.eventDate} • {ticket.eventStartTime}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-outline">location_on</span>
              <span className="truncate">{ticket.eventVenue}, {ticket.eventCity}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-outline">person</span>
              <span>Holder: <strong className="text-on-surface">{ticket.holderName}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-outline">payments</span>
              <span>Price: <strong>{formatPKR(ticket.price)}</strong></span>
            </div>
          </div>
        </div>

        {/* Footer & QR Action */}
        <div className="pt-3 border-t border-surface-variant flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-outline">Code:</span>
            <span className="font-mono text-xs font-bold text-on-surface bg-surface-container px-2 py-0.5 rounded">
              {ticket.qrCode}
            </span>
          </div>

          <Link
            href={`/tickets/${ticket.id}`}
            className="bg-primary hover:bg-primary-container text-on-primary text-xs font-bold px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">qr_code_2</span>
            <span>View QR Pass</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
