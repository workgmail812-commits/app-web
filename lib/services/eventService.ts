import { getData, setData, updateData, createData } from "@/lib/firebase/database";
import { EventItem, EventCategory } from "@/types/event";
import { INITIAL_PAKISTAN_EVENTS } from "@/lib/mockData";

export async function getAllEvents(): Promise<EventItem[]> {
  try {
    const rawEvents = await getData<Record<string, EventItem>>('events');
    if (!rawEvents || Object.keys(rawEvents).length === 0) {
      // Seed default Pakistani events into Firebase Realtime Database
      await seedInitialEvents();
      return INITIAL_PAKISTAN_EVENTS;
    }
    return Object.values(rawEvents);
  } catch (error) {
    console.warn("Failed to fetch events from Firebase, falling back to initial data:", error);
    return INITIAL_PAKISTAN_EVENTS;
  }
}

export async function seedInitialEvents(): Promise<void> {
  for (const evt of INITIAL_PAKISTAN_EVENTS) {
    await setData(`events/${evt.id}`, evt);
  }
}

export async function getEventById(eventId: string): Promise<EventItem | null> {
  try {
    const evt = await getData<EventItem>(`events/${eventId}`);
    if (evt) return evt;
    // Fallback to mock data if not found in db
    const found = INITIAL_PAKISTAN_EVENTS.find(e => e.id === eventId);
    return found || null;
  } catch (error) {
    console.warn(`Failed to fetch event ${eventId}:`, error);
    return INITIAL_PAKISTAN_EVENTS.find(e => e.id === eventId) || null;
  }
}

export async function createEvent(eventData: Omit<EventItem, 'id' | 'createdAt'>): Promise<EventItem> {
  const newId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date().toISOString();

  const newEvent: EventItem = {
    ...eventData,
    id: newId,
    createdAt: now,
    updatedAt: now,
  };

  await setData(`events/${newId}`, newEvent);
  return newEvent;
}

export async function updateEvent(eventId: string, updates: Partial<EventItem>): Promise<void> {
  await updateData(`events/${eventId}`, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function getEventsByOrganizer(organizerId: string): Promise<EventItem[]> {
  const all = await getAllEvents();
  return all.filter(e => e.organizerId === organizerId);
}

export async function filterEvents(params: {
  query?: string;
  city?: string;
  category?: string;
  status?: string;
}): Promise<EventItem[]> {
  const all = await getAllEvents();
  return all.filter(event => {
    if (params.status && event.status !== params.status) {
      return false;
    }
    if (params.city && params.city !== 'All Cities' && params.city !== 'All' && event.city !== params.city) {
      return false;
    }
    if (params.category && params.category !== 'All' && event.category !== params.category) {
      return false;
    }
    if (params.query && params.query.trim() !== '') {
      const q = params.query.toLowerCase().trim();
      const matchTitle = event.title.toLowerCase().includes(q);
      const matchDesc = event.description.toLowerCase().includes(q);
      const matchVenue = event.venueName.toLowerCase().includes(q);
      const matchCity = event.city.toLowerCase().includes(q);
      const matchTags = event.tags?.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchVenue && !matchCity && !matchTags) {
        return false;
      }
    }
    return true;
  });
}
