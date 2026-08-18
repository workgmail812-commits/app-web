'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getEventsByOrganizer } from '@/lib/services/eventService';
import { getData } from '@/lib/firebase/database';
import { verifyAndCheckInTicket } from '@/lib/services/ticketService';
import { EventItem } from '@/types/event';
import { TicketItem } from '@/types/ticket';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatPKR } from '@/lib/utils/formatters';

function AttendeesContent() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') || 'all';

  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [checkingInId, setCheckingInId] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      setLoading(true);
      try {
        const orgEvents = await getEventsByOrganizer(user.uid);
        setEvents(orgEvents);

        const orgEventIds = new Set(orgEvents.map((e) => e.id));
        const rawTickets = await getData<Record<string, TicketItem>>('tickets');
        if (rawTickets) {
          const matching = Object.values(rawTickets).filter((t) =>
            orgEventIds.has(t.eventId)
          );
          setTickets(matching);
        }
      } catch (e) {
        console.warn("Failed to load attendees:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const handleManualCheckIn = async (ticket: TicketItem) => {
    setCheckingInId(ticket.id);
    try {
      const res = await verifyAndCheckInTicket(ticket.qrCode);
      if (res.success && res.ticket) {
        setTickets((prev) =>
          prev.map((t) => (t.id === ticket.id ? res.ticket! : t))
        );
      }
    } catch (e) {
      console.warn("Failed to manual check-in:", e);
    } finally {
      setCheckingInId(null);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (selectedEventId !== 'all' && t.eventId !== selectedEventId) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = t.holderName.toLowerCase().includes(q);
      const matchEmail = t.holderEmail.toLowerCase().includes(q);
      const matchCode = t.qrCode.toLowerCase().includes(q);
      const matchTier = t.tierName.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchCode && !matchTier) return false;
    }
    return true;
  });

  if (loading) {
    return <LoadingState message="Loading attendee rosters..." />;
  }

  const checkedInCount = tickets.filter((t) => t.status === 'used').length;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            Attendee Rosters & Check-In
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Search, filter, and manually check-in attendees across your events.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 text-xs flex items-center gap-2">
            <span className="text-outline uppercase font-bold text-[10px]">Checked In:</span>
            <span className="font-extrabold text-emerald-600">
              {checkedInCount} / {tickets.length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="w-full md:flex-1 relative flex items-center">
          <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by attendee name, email, or pass code..."
            className="w-full pl-11 pr-4 py-2.5 text-xs text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40"
          />
        </div>

        {/* Event Selector */}
        <div className="w-full md:w-64 relative flex items-center">
          <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
            event
          </span>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full pl-11 pr-8 py-2.5 text-xs text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40 appearance-none cursor-pointer"
          >
            <option value="all">All My Events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
          <span className="material-symbols-outlined absolute right-3 text-outline pointer-events-none text-base">
            expand_more
          </span>
        </div>

        {/* Status Selector */}
        <div className="w-full md:w-44 relative flex items-center">
          <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
            filter_alt
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-11 pr-8 py-2.5 text-xs text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40 appearance-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="valid">Valid (Unused)</option>
            <option value="used">Checked In</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <span className="material-symbols-outlined absolute right-3 text-outline pointer-events-none text-base">
            expand_more
          </span>
        </div>
      </div>

      {/* Attendees Table */}
      {filteredTickets.length > 0 ? (
        <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-variant text-outline uppercase text-[10px] tracking-wider">
                  <th className="pb-3 font-bold">Attendee</th>
                  <th className="pb-3 font-bold">Event Title</th>
                  <th className="pb-3 font-bold">Ticket Tier</th>
                  <th className="pb-3 font-bold">Pass Code</th>
                  <th className="pb-3 font-bold">Status</th>
                  <th className="pb-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-surface-container/50 transition-colors">
                    <td className="py-4 pr-4">
                      <div>
                        <p className="font-bold text-on-surface">{ticket.holderName}</p>
                        <p className="text-[11px] text-outline truncate">{ticket.holderEmail}</p>
                      </div>
                    </td>
                    <td className="py-4 pr-4 text-on-surface-variant max-w-[180px] truncate">
                      {ticket.eventTitle}
                    </td>
                    <td className="py-4 pr-4">
                      <span className="font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md text-[11px]">
                        {ticket.tierName}
                      </span>
                    </td>
                    <td className="py-4 pr-4 font-mono font-bold text-on-surface">
                      {ticket.qrCode}
                    </td>
                    <td className="py-4 pr-4">
                      <Badge
                        variant={ticket.status === 'used' ? 'neutral' : ticket.status === 'valid' ? 'success' : 'error'}
                        size="sm"
                      >
                        {ticket.status === 'used' ? 'Checked In' : ticket.status}
                      </Badge>
                    </td>
                    <td className="py-4 text-right">
                      {ticket.status === 'valid' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          isLoading={checkingInId === ticket.id}
                          onClick={() => handleManualCheckIn(ticket)}
                          className="text-xs py-1"
                        >
                          Check In
                        </Button>
                      ) : (
                        <span className="text-[11px] text-outline">
                          {ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Verified'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No attendees found"
          description="No tickets or bookings match your current search and filter settings."
          icon="group"
        />
      )}
    </div>
  );
}

export default function AttendeesPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading attendees..." />}>
      <AttendeesContent />
    </Suspense>
  );
}
