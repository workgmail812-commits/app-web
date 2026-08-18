import { getData, setData } from "@/lib/firebase/database";
import { OrderItem, PaymentMethod } from "@/types/order";
import { createTicketsForOrder } from "./ticketService";
import { createNotification } from "./notificationService";
import { EventItem } from "@/types/event";

export async function processCheckout(params: {
  userId: string;
  event: EventItem;
  tierSelections: { tierId: string; tierName: string; price: number; quantity: number }[];
  paymentMethod: PaymentMethod;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
}): Promise<OrderItem> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  let subtotal = 0;
  const items = params.tierSelections
    .filter(s => s.quantity > 0)
    .map(s => {
      const itemSub = s.price * s.quantity;
      subtotal += itemSub;
      return {
        tierId: s.tierId,
        tierName: s.tierName,
        price: s.price,
        quantity: s.quantity,
        subtotal: itemSub,
      };
    });

  if (items.length === 0) {
    throw new Error("No tickets selected for checkout");
  }

  // 3% standard ticketing service fee or flat Rs. 50 minimum
  const fees = Math.round(Math.max(50, subtotal * 0.03));
  const total = subtotal + fees;

  const order: OrderItem = {
    id: orderId,
    userId: params.userId,
    eventId: params.event.id,
    eventTitle: params.event.title,
    eventDate: params.event.date,
    eventVenue: params.event.venueName,
    eventCity: params.event.city,
    eventImage: params.event.coverImage,
    items,
    subtotal,
    fees,
    total,
    paymentMethod: params.paymentMethod,
    status: 'confirmed',
    buyerName: params.buyerName,
    buyerEmail: params.buyerEmail,
    buyerPhone: params.buyerPhone,
    ticketIds: [],
    createdAt: now,
    transactionRef: `PK-${Date.now().toString().slice(-6)}-${params.paymentMethod.toUpperCase()}`,
  };

  // 1. Save Order
  await setData(`orders/${orderId}`, order);

  // 2. Generate actual tickets in Firebase
  const createdTickets = await createTicketsForOrder(order);
  order.ticketIds = createdTickets.map(t => t.id);
  await setData(`orders/${orderId}/ticketIds`, order.ticketIds);

  // 3. Notify user
  await createNotification({
    userId: params.userId,
    title: "Tickets Confirmed! 🎟️",
    message: `Your booking for "${params.event.title}" has been confirmed. ${createdTickets.length} ticket(s) issued.`,
    type: 'order',
    link: `/tickets`,
  });

  return order;
}

export async function getUserOrders(userId: string): Promise<OrderItem[]> {
  try {
    const raw = await getData<Record<string, OrderItem>>('orders');
    if (!raw) return [];
    return Object.values(raw)
      .filter(o => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.warn("Failed to fetch user orders:", error);
    return [];
  }
}

export async function getOrderById(orderId: string): Promise<OrderItem | null> {
  try {
    return await getData<OrderItem>(`orders/${orderId}`);
  } catch (error) {
    console.warn(`Failed to fetch order ${orderId}:`, error);
    return null;
  }
}

export async function getAllOrders(): Promise<OrderItem[]> {
  try {
    const raw = await getData<Record<string, OrderItem>>('orders');
    if (!raw) return [];
    return Object.values(raw);
  } catch (error) {
    console.warn("Failed to fetch all orders:", error);
    return [];
  }
}
