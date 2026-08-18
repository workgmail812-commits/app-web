'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { EventItem } from '@/types/event';
import { formatPKR } from '@/lib/utils/formatters';
import { useAuth } from '@/lib/context/AuthContext';
import { toggleSaveEvent } from '@/lib/services/authService';

export interface EventCardProps {
  event: EventItem;
  isSavedInitial?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isSavedInitial = false,
}) => {
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [saving, setSaving] = useState(false);

  const minPrice = event.ticketTiers && event.ticketTiers.length > 0
    ? Math.min(...event.ticketTiers.map(t => t.price))
    : 0;

  const handleSaveToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setSaving(true);
    try {
      const newState = await toggleSaveEvent(user.uid, event.id);
      setIsSaved(newState);
    } catch (err) {
      console.warn("Failed to toggle save event:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="group bg-surface-container-lowest rounded-2xl shadow-card hover:shadow-card-hover border border-outline-variant/30 overflow-hidden transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      <Link href={`/events/${event.id}`} className="block relative">
        {/* Cover Image Container */}
        <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-surface-container">
          <img
            src={event.coverImage || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80'}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {event.isTrending && (
              <div className="glass-badge px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-error animate-pulse"></span>
                <span className="text-[11px] font-bold text-on-surface">Trending</span>
              </div>
            )}
            <div className="glass-badge px-2.5 py-1 rounded-full text-[11px] font-semibold text-primary shadow-sm">
              {event.category}
            </div>
          </div>

          {/* Save / Bookmark Button */}
          <button
            onClick={handleSaveToggle}
            disabled={saving}
            className="absolute top-3 right-3 w-8 h-8 rounded-full glass-badge flex items-center justify-center text-on-surface hover:text-error hover:scale-110 active:scale-95 transition-all shadow-sm z-10"
            title={isSaved ? "Remove from saved" : "Save event"}
          >
            <span
              className={`material-symbols-outlined text-lg transition-colors ${
                isSaved ? 'text-error fill-1' : 'text-on-surface'
              }`}
            >
              favorite
            </span>
          </button>
        </div>

        {/* Card Content */}
        <div className="p-4 sm:p-5 flex flex-col gap-2.5">
          <h3 className="font-bold text-base sm:text-lg text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
            {event.title}
          </h3>

          <div className="flex flex-col gap-1.5 text-xs text-on-surface-variant">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-outline">calendar_today</span>
              <span className="font-medium truncate">{event.date} • {event.startTime}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-outline">location_on</span>
              <span className="font-medium truncate">{event.venueName}, {event.city}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Card Footer with Price and Buy Button */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-surface-variant flex items-center justify-between mt-auto">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-outline tracking-wider">Starting from</span>
          <span className="text-base font-extrabold text-primary font-heading">
            {minPrice > 0 ? formatPKR(minPrice) : 'Free Entry'}
          </span>
        </div>

        <Link
          href={`/events/${event.id}`}
          className="bg-tertiary-container hover:bg-tertiary text-on-tertiary-container text-xs font-bold px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center gap-1"
        >
          <span>Buy Ticket</span>
          <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>
    </div>
  );
};
