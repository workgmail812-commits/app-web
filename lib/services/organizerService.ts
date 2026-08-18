import { getData, setData, updateData } from "@/lib/firebase/database";
import { OrganizerProfile } from "@/types/organizer";
import { getEventsByOrganizer } from "./eventService";
import { getAllOrders } from "./orderService";
import { OrderItem } from "@/types/order";

export async function getOrganizerProfile(userId: string): Promise<OrganizerProfile | null> {
  try {
    return await getData<OrganizerProfile>(`organizers/${userId}`);
  } catch (error) {
    console.warn(`Failed to fetch organizer profile for ${userId}:`, error);
    return null;
  }
}

export async function updateOrganizerProfile(
  userId: string,
  data: Partial<OrganizerProfile>
): Promise<void> {
  await updateData(`organizers/${userId}`, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export interface OrganizerStats {
  totalRevenue: number;
  totalTicketsSold: number;
  activeEventsCount: number;
  totalAttendeesCount: number;
}

export async function getOrganizerMetrics(userId: string): Promise<{
  stats: OrganizerStats;
  recentOrders: OrderItem[];
}> {
  const events = await getEventsByOrganizer(userId);
  const eventIds = new Set(events.map(e => e.id));

  let totalTicketsSold = 0;
  let activeEventsCount = 0;

  events.forEach(evt => {
    if (evt.status === 'published') activeEventsCount++;
    evt.ticketTiers?.forEach(tier => {
      totalTicketsSold += tier.quantitySold || 0;
    });
  });

  const allOrders = await getAllOrders();
  const organizerOrders = allOrders.filter(o => eventIds.has(o.eventId));

  const totalRevenue = organizerOrders.reduce((sum, o) => sum + o.subtotal, 0);

  return {
    stats: {
      totalRevenue,
      totalTicketsSold,
      activeEventsCount,
      totalAttendeesCount: totalTicketsSold,
    },
    recentOrders: organizerOrders.slice(0, 10),
  };
}
