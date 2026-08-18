'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getUserOrders } from '@/lib/services/orderService';
import { OrderItem } from '@/types/order';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatPKR } from '@/lib/utils/formatters';

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      setLoading(true);
      getUserOrders(user.uid)
        .then((ords) => setOrders(ords))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return <LoadingState message="Loading your transaction history..." />;
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Order & Transaction History
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Review all your ticket purchases and official booking receipts in PKR.
        </p>
      </div>

      {orders.length > 0 ? (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              {/* Event & Order Details */}
              <div className="flex items-start gap-4 flex-1">
                <img
                  src={order.eventImage}
                  alt={order.eventTitle}
                  className="w-16 h-16 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-outline">
                      {order.id}
                    </span>
                    <Badge variant="success" size="sm">
                      {order.status}
                    </Badge>
                  </div>

                  <h3 className="font-bold text-base text-on-surface mt-0.5">{order.eventTitle}</h3>
                  <p className="text-xs text-on-surface-variant">
                    {order.eventDate} • {order.eventVenue}, {order.eventCity}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {order.items.map((item, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-medium bg-surface-container px-2.5 py-0.5 rounded-lg text-on-surface"
                      >
                        {item.quantity}x {item.tierName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Price & Action */}
              <div className="flex items-center md:flex-col items-end justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-surface-variant">
                <div className="text-left md:text-right">
                  <span className="text-[10px] uppercase font-bold text-outline">Total Paid</span>
                  <p className="text-lg font-extrabold text-primary font-heading">
                    {formatPKR(order.total)}
                  </p>
                  <span className="text-[10px] text-outline capitalize">
                    via {order.paymentMethod}
                  </span>
                </div>

                <Link
                  href="/tickets"
                  className="bg-primary hover:bg-primary-container text-on-primary text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1 shrink-0"
                >
                  <span className="material-symbols-outlined text-base">qr_code_2</span>
                  <span>View Tickets</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No orders placed yet"
          description="You haven't purchased any event tickets so far. Explore upcoming events to get started!"
          actionText="Browse Events"
          onAction={() => router.push('/explore')}
          icon="receipt_long"
        />
      )}
    </div>
  );
}
