'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { getEventsByOrganizer } from '@/lib/services/eventService';
import { EventItem, EventStatus } from '@/types/event';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatPKR } from '@/lib/utils/formatters';

export default function MyEventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (user) {
      setLoading(true);
      getEventsByOrganizer(user.uid)
        .then((items) => setEvents(items))
        .finally(() => setLoading(false));
    }
  }, [user]);

  const filteredEvents = events.filter((e) => {
    if (statusFilter === 'all') return true;
    return e.status === statusFilter;
  });

  if (loading) {
    return <LoadingState message="Loading your events roster..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            My Events Roster
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Manage your published events, drafts, and ticket inventories.
          </p>
        </div>

        <Link
          href="/organizer/events/create"
          className="bg-primary hover:bg-primary-container text-on-primary text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>Create New Event</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
        {['all', 'published', 'draft', 'sold_out', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-all ${
              statusFilter === status
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:border-primary/40'
            }`}
          >
            {status.replace('_', ' ')} (
            {status === 'all'
              ? events.length
              : events.filter((e) => e.status === status).length}
            )
          </button>
        ))}
      </div>

      {/* Events List */}
      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((event) => {
            const totalSold = event.ticketTiers?.reduce((s, t) => s + (t.quantitySold || 0), 0) || 0;
            const totalCap = event.ticketTiers?.reduce((s, t) => s + (t.quantity || 0), 0) || 0;
            const revenue = event.ticketTiers?.reduce((s, t) => s + (t.price * (t.quantitySold || 0)), 0) || 0;

            return (
              <div
                key={event.id}
                className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full bg-surface-container">
                    <img
                      src={event.coverImage}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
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
                      <Badge variant="glass" size="sm">
                        {event.category}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col gap-3">
                    <h3 className="font-bold text-base text-on-surface line-clamp-1">{event.title}</h3>
                    <div className="flex flex-col gap-1 text-xs text-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-base text-outline">calendar_today</span>
                        <span>{event.date} • {event.startTime}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-base text-outline">location_on</span>
                        <span className="truncate">{event.venueName}, {event.city}</span>
                      </div>
                    </div>

                    {/* Sales Metrics */}
                    <div className="p-3 bg-surface-container rounded-2xl flex items-center justify-between text-xs mt-1">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-outline">Tickets Sold</span>
                        <p className="font-bold text-on-surface">{totalSold} / {totalCap}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-outline">Est. Revenue</span>
                        <p className="font-extrabold text-primary font-heading">{formatPKR(revenue)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center justify-between border-t border-surface-variant mt-2 pt-3">
                  <Link
                    href={`/events/${event.id}`}
                    target="_blank"
                    className="text-xs font-bold text-on-surface-variant hover:text-primary flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    <span>Public Page</span>
                  </Link>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/organizer/attendees?eventId=${event.id}`}
                      className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-bold flex items-center gap-1"
                      title="View Attendees"
                    >
                      <span className="material-symbols-outlined text-base">group</span>
                    </Link>
                    <Link
                      href={`/organizer/events/${event.id}`}
                      className="bg-primary hover:bg-primary-container text-on-primary text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                      <span>Manage</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No events in this category"
          description="Create a new event or switch status filter tabs above."
          actionText="Create New Event"
          onAction={() => (window.location.href = '/organizer/events/create')}
          icon="event"
        />
      )}
    </div>
  );
}
