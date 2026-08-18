export type EventCategory = 
  | 'Concerts' 
  | 'Food & Dining' 
  | 'Technology' 
  | 'Nightlife' 
  | 'Festivals' 
  | 'Theatre & Arts' 
  | 'Sports' 
  | 'Workshops' 
  | 'Corporate';

export type EventStatus = 'draft' | 'published' | 'sold_out' | 'cancelled' | 'completed';

export interface TicketTier {
  id: string;
  name: string;
  description?: string;
  price: number; // In PKR
  quantity: number;
  quantitySold: number;
  saleStart?: string;
  saleEnd?: string;
  status: 'active' | 'sold_out' | 'hidden';
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  galleryImages?: string[];
  category: EventCategory;
  date: string; // e.g. "2026-10-28" or "Sat, Oct 28"
  startDate: string; // ISO date string
  endDate?: string;
  startTime: string; // e.g. "8:00 PM"
  endTime?: string; // e.g. "11:30 PM"
  venueName: string;
  address: string;
  city: 'Lahore' | 'Karachi' | 'Islamabad' | 'Rawalpindi' | 'Peshawar' | 'Multan' | 'Faisalabad' | string;
  organizerId: string;
  organizerName: string;
  organizerAvatar?: string;
  ticketTiers: TicketTier[];
  status: EventStatus;
  isFeatured?: boolean;
  isTrending?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
}
