import React from 'react';
import { EventItem } from '@/types/event';
import { EventCard } from './EventCard';

export interface EventGridProps {
  events: EventItem[];
  savedEventIds?: string[];
  emptyMessage?: string;
}

export const EventGrid: React.FC<EventGridProps> = ({
  events,
  savedEventIds = [],
  emptyMessage = "No events found matching your criteria.",
}) => {
  if (events.length === 0) {
    return (
      <div className="w-full py-12 text-center text-on-surface-variant">
        <p className="text-sm font-medium">{emptyMessage}</p>
      </div>
    );
  }

  const savedSet = new Set(savedEventIds);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          isSavedInitial={savedSet.has(event.id)}
        />
      ))}
    </div>
  );
};
