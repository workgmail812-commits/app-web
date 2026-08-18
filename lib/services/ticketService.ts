import { getData, setData, updateData } from "@/lib/firebase/database";
import { TicketItem, TicketStatus } from "@/types/ticket";
import { OrderItem } from "@/types/order";
import { generateTicketCode } from "@/lib/utils/formatters";
import { getEventById, updateEvent } from "./eventService";

export async function createTicketsForOrder(order: OrderItem): Promise<TicketItem[]> {
  const createdTickets: TicketItem[] = [];
  const now = new Date().toISOString();

  for (const item of order.items) {
    for (let i = 0; i < item.quantity; i++) {
      const ticketId = `tkt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const qrCode = generateTicketCode();

      const ticket: TicketItem = {
        id: ticketId,
        orderId: order.id,
        eventId: order.eventId,
        eventTitle: order.eventTitle,
        eventDate: order.eventDate,
        eventStartTime: "7:00 PM", // Default or inherited
        eventVenue: order.eventVenue,
        eventCity: order.eventCity,
        eventImage: order.eventImage,
        tierId: item.tierId,
        tierName: item.tierName,
        price: item.price,
        holderName: order.buyerName,
        holderEmail: order.buyerEmail,
        holderPhone: order.buyerPhone,
        userId: order.userId,
        qrCode: qrCode,
        status: 'valid',
        createdAt: now,
      };

      await setData(`tickets/${ticketId}`, ticket);
      createdTickets.push(ticket);
    }

    // Update quantity sold in event tier
    try {
      const event = await getEventById(order.eventId);
      if (event && event.ticketTiers) {
        const updatedTiers = event.ticketTiers.map(t => {
          if (t.id === item.tierId) {
            const sold = (t.quantitySold || 0) + item.quantity;
            return {
              ...t,
              quantitySold: sold,
              status: sold >= t.quantity ? ('sold_out' as const) : t.status,
            };
          }
          return t;
        });
        await updateEvent(order.eventId, { ticketTiers: updatedTiers });
      }
    } catch (e) {
      console.warn("Failed to update ticket tier sold count:", e);
    }
  }

  return createdTickets;
}

export async function getUserTickets(userId: string): Promise<TicketItem[]> {
  try {
    const raw = await getData<Record<string, TicketItem>>('tickets');
    if (!raw) return [];
    return Object.values(raw).filter(t => t.userId === userId);
  } catch (error) {
    console.warn("Failed to fetch user tickets:", error);
    return [];
  }
}

export async function getTicketById(ticketId: string): Promise<TicketItem | null> {
  try {
    const ticket = await getData<TicketItem>(`tickets/${ticketId}`);
    if (ticket) return ticket;
    // Also try searching by QR code if passed as identifier
    const all = await getData<Record<string, TicketItem>>('tickets');
    if (all) {
      const found = Object.values(all).find(t => t.qrCode === ticketId || t.id === ticketId);
      if (found) return found;
    }
    return null;
  } catch (error) {
    console.warn(`Failed to fetch ticket ${ticketId}:`, error);
    return null;
  }
}

export interface VerificationResult {
  success: boolean;
  message: string;
  ticket?: TicketItem;
  alreadyCheckedIn?: boolean;
}

export async function verifyAndCheckInTicket(
  code: string,
  eventId?: string
): Promise<VerificationResult> {
  const allTickets = await getData<Record<string, TicketItem>>('tickets');
  if (!allTickets) {
    return { success: false, message: "Ticket database is currently empty." };
  }

  const cleanCode = code.trim().toUpperCase();
  const ticket = Object.values(allTickets).find(
    t => t.qrCode.toUpperCase() === cleanCode || t.id.toUpperCase() === cleanCode
  );

  if (!ticket) {
    return { success: false, message: "Invalid ticket! No matching ticket found." };
  }

  if (eventId && ticket.eventId !== eventId) {
    return {
      success: false,
      message: `Ticket belongs to a different event (${ticket.eventTitle}).`,
      ticket,
    };
  }

  if (ticket.status === 'used') {
    return {
      success: false,
      alreadyCheckedIn: true,
      message: `Already checked in at ${ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleTimeString() : 'earlier'}.`,
      ticket,
    };
  }

  if (ticket.status === 'cancelled' || ticket.status === 'refunded') {
    return {
      success: false,
      message: `Ticket is ${ticket.status}. Entry forbidden.`,
      ticket,
    };
  }

  // Mark as checked in
  const now = new Date().toISOString();
  await updateData(`tickets/${ticket.id}`, {
    status: 'used',
    checkedInAt: now,
  });

  const updatedTicket: TicketItem = {
    ...ticket,
    status: 'used',
    checkedInAt: now,
  };

  return {
    success: true,
    message: "Ticket verified successfully! Welcome attendee.",
    ticket: updatedTicket,
  };
}

export async function getEventAttendees(eventId: string): Promise<TicketItem[]> {
  try {
    const raw = await getData<Record<string, TicketItem>>('tickets');
    if (!raw) return [];
    return Object.values(raw).filter(t => t.eventId === eventId);
  } catch (error) {
    console.warn(`Failed to fetch attendees for event ${eventId}:`, error);
    return [];
  }
}
