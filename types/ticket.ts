export type TicketStatus = 'valid' | 'used' | 'cancelled' | 'refunded';

export interface TicketItem {
  id: string;
  orderId: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventStartTime: string;
  eventVenue: string;
  eventCity: string;
  eventImage: string;
  tierId: string;
  tierName: string;
  price: number; // PKR
  holderName: string;
  holderEmail: string;
  holderPhone?: string;
  userId: string;
  qrCode: string; // Unique string encoded into the QR
  status: TicketStatus;
  checkedInAt?: string;
  checkedInBy?: string;
  createdAt: string;
}
