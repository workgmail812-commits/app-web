'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getAllEvents } from '@/lib/services/eventService';
import { getSavedEventIds } from '@/lib/services/authService';
import { EventItem } from '@/types/event';
import { EventCard } from '@/components/common/EventCard';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';

export default function SavedEventsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [savedEvents, setSavedEvents] = useState<EventItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      setLoading(true);
      Promise.all([getAllEvents(), getSavedEventIds(user.uid)])
        .then(([events, ids]) => {
          setSavedIds(ids);
          const filtered = events.filter((e) => ids.includes(e.id));
          setSavedEvents(filtered);
        })
        .catch((e) => console.warn("Failed to load saved events:", e))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return <LoadingState message="Loading your bookmarked Pakistani events..." />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Saved Events
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Events you have bookmarked to attend or track.
        </p>
      </div>

      {savedEvents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isSavedInitial={true}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No saved events yet"
          description="Bookmark upcoming concerts, tech summits, or festivals to keep track of them here."
          actionText="Explore Events"
          onAction={() => router.push('/explore')}
          icon="favorite"
        />
      )}
    </div>
  );
}
