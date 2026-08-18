export type PaymentMethod = 'jazzcash' | 'easypaisa' | 'card' | 'bank_transfer' | 'gate';
export type OrderStatus = 'confirmed' | 'pending' | 'cancelled' | 'refunded';

export interface OrderItemTier {
  tierId: string;
  tierName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderItem {
  id: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventVenue: string;
  eventCity: string;
  eventImage: string;
  items: OrderItemTier[];
  subtotal: number; // PKR
  fees: number; // Service fee in PKR
  total: number; // Final total in PKR
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  ticketIds: string[];
  createdAt: string;
  transactionRef?: string;
}
