'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import confetti from 'canvas-confetti';
import { getOrderById } from '@/lib/services/orderService';
import { OrderItem } from '@/types/order';
import { formatPKR } from '@/lib/utils/formatters';
import { LoadingState } from '@/components/ui/LoadingState';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Launch celebratory confetti!
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    if (orderId) {
      getOrderById(orderId).then((ord) => {
        setOrder(ord);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [orderId]);

  if (loading) {
    return <LoadingState message="Fetching confirmed order details..." />;
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-12 flex flex-col items-center text-center">
      {/* Success Animation Container */}
      <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-6 shadow-card animate-bounce">
        <span className="material-symbols-outlined text-4xl font-bold">check_circle</span>
      </div>

      <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 mb-2">
        Payment Confirmed
      </span>

      <h1 className="text-2xl sm:text-4xl font-extrabold text-on-surface font-heading">
        You're Going to the Event! 🎉
      </h1>
      <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mt-2">
        Your booking has been confirmed and official digital QR tickets have been generated.
      </p>

      {/* Order Card */}
      {order && (
        <div className="w-full bg-surface-container-lowest p-6 sm:p-8 rounded-3xl border border-outline-variant/40 shadow-card my-8 text-left flex flex-col gap-4">
          <div className="flex items-center justify-between pb-4 border-b border-surface-variant">
            <div>
              <span className="text-[10px] uppercase font-bold text-outline">Order Reference</span>
              <p className="text-xs font-mono font-bold text-on-surface">{order.id}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-outline">Total Paid</span>
              <p className="text-base font-extrabold text-primary font-heading">{formatPKR(order.total)}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <img
              src={order.eventImage}
              alt={order.eventTitle}
              className="w-20 h-20 rounded-2xl object-cover shrink-0"
            />
            <div className="flex-1">
              <h3 className="font-bold text-base text-on-surface">{order.eventTitle}</h3>
              <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-outline">calendar_today</span>
                {order.eventDate}
              </p>
              <p className="text-xs text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-outline">location_on</span>
                {order.eventVenue}, {order.eventCity}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-surface-variant flex items-center justify-between text-xs text-on-surface-variant">
            <span>Primary Attendee: <strong className="text-on-surface">{order.buyerName}</strong></span>
            <span className="capitalize">Method: <strong>{order.paymentMethod}</strong></span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
        <Link
          href="/tickets"
          className="flex-1 bg-primary hover:bg-primary-container text-on-primary text-sm font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">qr_code_2</span>
          <span>View My QR Tickets</span>
        </Link>
        <Link
          href="/home"
          className="flex-1 bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-bold py-3.5 px-6 rounded-2xl transition-all flex items-center justify-center gap-2"
        >
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading payment success..." />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
