'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getTicketById } from '@/lib/services/ticketService';
import { TicketItem } from '@/types/ticket';
import { QRDisplay } from '@/components/common/QRDisplay';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatPKR } from '@/lib/utils/formatters';

export default function TicketDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.ticketId as string;

  const [ticket, setTicket] = useState<TicketItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ticketId) {
      setLoading(true);
      getTicketById(ticketId)
        .then((t) => setTicket(t))
        .finally(() => setLoading(false));
    }
  }, [ticketId]);

  if (loading) {
    return <LoadingState message="Retrieving your digital ticket pass..." />;
  }

  if (!ticket) {
    return (
      <div className="w-full max-w-md mx-auto py-20 px-4 text-center">
        <h2 className="text-xl font-bold text-on-surface">Ticket pass not found</h2>
        <p className="text-xs text-on-surface-variant mt-2 mb-6">
          This ticket ID may be invalid or belongs to another user.
        </p>
        <Link
          href="/tickets"
          className="bg-primary text-on-primary text-xs font-bold px-6 py-2.5 rounded-xl"
        >
          Back to My Tickets
        </Link>
      </div>
    );
  }

  const isUsed = ticket.status === 'used';
  const isCancelled = ticket.status === 'cancelled' || ticket.status === 'refunded';

  return (
    <div className="w-full max-w-xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-6">
      {/* Back link */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>Back to Passes</span>
        </button>

        <Badge
          variant={isUsed ? 'neutral' : isCancelled ? 'error' : 'success'}
          size="sm"
        >
          {isUsed ? 'Checked In' : isCancelled ? ticket.status : 'Valid Pass'}
        </Badge>
      </div>

      {/* Main Ticket Pass Card */}
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 shadow-[0px_12px_32px_rgba(15,23,42,0.12)] overflow-hidden">
        {/* Ticket Header Banner */}
        <div className="relative h-44 w-full bg-surface-container">
          <img
            src={ticket.eventImage}
            alt={ticket.eventTitle}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/30 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="text-[10px] uppercase font-bold text-secondary-fixed tracking-wider">
              {ticket.eventCity}, Pakistan
            </span>
            <h2 className="text-xl font-extrabold font-heading mt-0.5 leading-tight">
              {ticket.eventTitle}
            </h2>
          </div>
        </div>

        {/* Dynamic QR Code Pass Container */}
        <div className="p-6 sm:p-8 flex flex-col items-center">
          <QRDisplay
            value={ticket.qrCode}
            size={220}
            title={ticket.tierName}
            subtitle="Present this official barcode at entrance"
          />

          {/* Ticket Information Grid */}
          <div className="w-full grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-surface-variant text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-outline">Holder</span>
              <p className="font-bold text-on-surface mt-0.5">{ticket.holderName}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-outline">Ticket Tier</span>
              <p className="font-bold text-primary mt-0.5">{ticket.tierName}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-outline">Date & Time</span>
              <p className="font-bold text-on-surface mt-0.5">{ticket.eventDate}</p>
              <p className="text-[11px] text-on-surface-variant">{ticket.eventStartTime}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-outline">Venue</span>
              <p className="font-bold text-on-surface mt-0.5 truncate">{ticket.eventVenue}</p>
              <p className="text-[11px] text-on-surface-variant">{ticket.eventCity}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-outline">Pass Price</span>
              <p className="font-bold text-on-surface mt-0.5">{formatPKR(ticket.price)}</p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-outline">Order Ref</span>
              <p className="font-mono text-[11px] text-on-surface-variant mt-0.5 truncate">{ticket.orderId}</p>
            </div>
          </div>
        </div>

        {/* Card Footer Warning */}
        <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant/30 text-center">
          <p className="text-[11px] text-on-surface-variant">
            Each digital pass is valid for one-time admission. Duplicate QR codes will be flagged at the gate scanner.
          </p>
        </div>
      </div>
    </div>
  );
}
