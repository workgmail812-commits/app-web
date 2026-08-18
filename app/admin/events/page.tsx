'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAllEvents, updateEvent } from '@/lib/services/eventService';
import { EventItem, EventStatus } from '@/types/event';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getAllEvents()
      .then((items) => setEvents(items))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleFeatured = async (evt: EventItem) => {
    setActionId(evt.id);
    const newFeatured = !evt.isFeatured;
    try {
      await updateEvent(evt.id, { isFeatured: newFeatured });
      setEvents((prev) =>
        prev.map((e) => (e.id === evt.id ? { ...e, isFeatured: newFeatured } : e))
      );
    } catch (e) {
      console.warn("Failed to toggle feature:", e);
    } finally {
      setActionId(null);
    }
  };

  const handleStatusChange = async (evt: EventItem, newStatus: EventStatus) => {
    setActionId(evt.id);
    try {
      await updateEvent(evt.id, { status: newStatus });
      setEvents((prev) =>
        prev.map((e) => (e.id === evt.id ? { ...e, status: newStatus } : e))
      );
    } catch (e) {
      console.warn("Failed to change status:", e);
    } finally {
      setActionId(null);
    }
  };

  if (loading) {
    return <LoadingState message="Loading events moderation queue..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Platform Events Moderation
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Approve, feature, and moderate all public and draft events across Pakistan.
        </p>
      </div>

      <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-variant text-outline uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-bold">Event Details</th>
                <th className="pb-3 font-bold">City & Venue</th>
                <th className="pb-3 font-bold">Organizer</th>
                <th className="pb-3 font-bold">Status</th>
                <th className="pb-3 font-bold">Featured</th>
                <th className="pb-3 font-bold text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {events.map((evt) => (
                <tr key={evt.id} className="hover:bg-surface-container/50 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={evt.coverImage}
                        alt={evt.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <h4 className="font-bold text-sm text-on-surface line-clamp-1">{evt.title}</h4>
                        <p className="text-[11px] text-outline">{evt.category} • {evt.date}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-on-surface-variant">{evt.venueName}, {evt.city}</td>
                  <td className="py-4 pr-4 font-semibold text-on-surface">{evt.organizerName}</td>
                  <td className="py-4 pr-4">
                    <Badge
                      variant={evt.status === 'published' ? 'success' : evt.status === 'sold_out' ? 'trending' : 'neutral'}
                      size="sm"
                    >
                      {evt.status}
                    </Badge>
                  </td>
                  <td className="py-4 pr-4">
                    <button
                      onClick={() => handleToggleFeatured(evt)}
                      disabled={actionId === evt.id}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                        evt.isFeatured
                          ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                          : 'bg-surface-container text-outline hover:text-on-surface'
                      }`}
                    >
                      {evt.isFeatured ? '★ Featured' : '☆ Standard'}
                    </button>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/events/${evt.id}`}
                        target="_blank"
                        className="p-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface"
                        title="View Live Page"
                      >
                        <span className="material-symbols-outlined text-base">open_in_new</span>
                      </Link>
                      {evt.status !== 'published' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          isLoading={actionId === evt.id}
                          onClick={() => handleStatusChange(evt, 'published')}
                          className="text-xs py-1"
                        >
                          Approve
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={actionId === evt.id}
                          onClick={() => handleStatusChange(evt, 'cancelled')}
                          className="text-xs py-1"
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
