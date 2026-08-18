'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getEventById, updateEvent } from '@/lib/services/eventService';
import { getEventAttendees } from '@/lib/services/ticketService';
import { EventItem, EventStatus } from '@/types/event';
import { TicketItem } from '@/types/ticket';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatPKR } from '@/lib/utils/formatters';

export default function ManageEventPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;

  const [event, setEvent] = useState<EventItem | null>(null);
  const [attendees, setAttendees] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (eventId) {
      setLoading(true);
      Promise.all([getEventById(eventId), getEventAttendees(eventId)])
        .then(([evt, atts]) => {
          setEvent(evt);
          setAttendees(atts);
        })
        .finally(() => setLoading(false));
    }
  }, [eventId]);

  const handleStatusChange = async (newStatus: EventStatus) => {
    if (!event) return;
    setSaving(true);
    try {
      await updateEvent(eventId, { status: newStatus });
      setEvent((prev) => (prev ? { ...prev, status: newStatus } : null));
      setMsg(`Event status updated to ${newStatus}`);
      setTimeout(() => setMsg(null), 3000);
    } catch (e) {
      console.warn("Failed to update status:", e);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading event management console..." />;
  }

  if (!event) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold">Event not found</h2>
        <Link href="/organizer/events" className="text-primary text-xs font-bold underline mt-2 block">
          Back to My Events
        </Link>
      </div>
    );
  }

  const totalSold = event.ticketTiers?.reduce((s, t) => s + (t.quantitySold || 0), 0) || attendees.length;
  const totalCap = event.ticketTiers?.reduce((s, t) => s + (t.quantity || 0), 0) || 100;
  const totalRevenue = event.ticketTiers?.reduce((s, t) => s + t.price * (t.quantitySold || 0), 0) || 0;
  const checkedInCount = attendees.filter((a) => a.status === 'used').length;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push('/organizer/events')}
            className="inline-flex items-center gap-1 text-xs font-bold text-on-surface-variant hover:text-primary mb-2"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Back to Events Roster</span>
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
              {event.title}
            </h1>
            <Badge
              variant={
                event.status === 'published'
                  ? 'success'
                  : event.status === 'sold_out'
                  ? 'trending'
                  : 'neutral'
              }
              size="sm"
            >
              {event.status}
            </Badge>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <Link
            href={`/organizer/scanner?eventId=${event.id}`}
            className="bg-primary text-on-primary text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm hover:bg-primary-container transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">qr_code_scanner</span>
            <span>Gate Scanner</span>
          </Link>
          <Link
            href={`/organizer/attendees?eventId=${event.id}`}
            className="bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">group</span>
            <span>Attendee List ({attendees.length})</span>
          </Link>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-base">check_circle</span>
          <span>{msg}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-card">
          <span className="text-[11px] font-bold text-outline uppercase tracking-wider">Gross Sales</span>
          <p className="text-2xl font-extrabold text-primary font-heading mt-1">{formatPKR(totalRevenue)}</p>
        </div>
        <div className="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-card">
          <span className="text-[11px] font-bold text-outline uppercase tracking-wider">Tickets Issued</span>
          <p className="text-2xl font-extrabold text-on-surface font-heading mt-1">{totalSold} / {totalCap}</p>
        </div>
        <div className="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-card">
          <span className="text-[11px] font-bold text-outline uppercase tracking-wider">Gate Check-Ins</span>
          <p className="text-2xl font-extrabold text-emerald-600 font-heading mt-1">{checkedInCount}</p>
        </div>
        <div className="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-card">
          <span className="text-[11px] font-bold text-outline uppercase tracking-wider">Capacity Fill</span>
          <p className="text-2xl font-extrabold text-on-surface font-heading mt-1">
            {totalCap > 0 ? Math.round((totalSold / totalCap) * 100) : 0}%
          </p>
        </div>
      </div>

      {/* Main Management Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Event Summary & Status Control */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <h3 className="font-bold text-base text-on-surface">Event Status Controller</h3>
            <p className="text-xs text-on-surface-variant">
              Change status to make this event publicly discoverable, mark as sold out, or close sales.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant={event.status === 'published' ? 'primary' : 'outline'}
                size="sm"
                isLoading={saving}
                onClick={() => handleStatusChange('published')}
              >
                Publish Live
              </Button>
              <Button
                variant={event.status === 'draft' ? 'secondary' : 'outline'}
                size="sm"
                isLoading={saving}
                onClick={() => handleStatusChange('draft')}
              >
                Save as Draft
              </Button>
              <Button
                variant={event.status === 'sold_out' ? 'cta' : 'outline'}
                size="sm"
                isLoading={saving}
                onClick={() => handleStatusChange('sold_out')}
              >
                Mark Sold Out
              </Button>
              <Button
                variant={event.status === 'completed' ? 'secondary' : 'outline'}
                size="sm"
                isLoading={saving}
                onClick={() => handleStatusChange('completed')}
              >
                Mark Completed
              </Button>
              <Button
                variant="danger"
                size="sm"
                isLoading={saving}
                onClick={() => handleStatusChange('cancelled')}
              >
                Cancel Event
              </Button>
            </div>
          </div>

          {/* Logistics Preview */}
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <h3 className="font-bold text-base text-on-surface">Logistics & Venue</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-outline uppercase">City & Venue</span>
                <p className="font-bold text-on-surface mt-0.5">{event.venueName}, {event.city}</p>
                <p className="text-on-surface-variant">{event.address}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-outline uppercase">Date & Timing</span>
                <p className="font-bold text-on-surface mt-0.5">{event.date}</p>
                <p className="text-on-surface-variant">{event.startTime} - {event.endTime || 'Late'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Ticket Tiers Roster */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <h3 className="font-bold text-base text-on-surface">Ticket Tiers Inventory</h3>

            <div className="flex flex-col gap-3">
              {event.ticketTiers?.map((tier) => (
                <div
                  key={tier.id}
                  className="p-4 bg-surface-container rounded-2xl border border-outline-variant/30 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-on-surface">{tier.name}</span>
                    <span className="font-extrabold text-primary">{formatPKR(tier.price)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Sold: <strong>{tier.quantitySold || 0}</strong> / {tier.quantity}</span>
                    <span className="text-[11px] text-outline font-medium">
                      {Math.max(0, tier.quantity - (tier.quantitySold || 0))} left
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
