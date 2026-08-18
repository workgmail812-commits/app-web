'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { processCheckout } from '@/lib/services/orderService';
import { EventItem } from '@/types/event';
import { PaymentMethod } from '@/types/order';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatPKR } from '@/lib/utils/formatters';

interface CheckoutPayload {
  event: EventItem;
  selections: {
    tierId: string;
    tierName: string;
    price: number;
    quantity: number;
  }[];
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, userProfile } = useAuth();

  const [payload, setPayload] = useState<CheckoutPayload | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('jazzcash');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('checkout_payload');
    if (!raw) {
      router.push('/explore');
      return;
    }
    try {
      const parsed: CheckoutPayload = JSON.parse(raw);
      setPayload(parsed);
    } catch (e) {
      router.push('/explore');
    }
  }, [router]);

  useEffect(() => {
    if (userProfile) {
      setBuyerName(userProfile.fullName || '');
      setBuyerEmail(userProfile.email || '');
      setBuyerPhone(userProfile.phone || '');
    }
  }, [userProfile]);

  if (!payload) {
    return (
      <div className="w-full min-h-[50vh] flex items-center justify-center">
        <p className="text-xs text-on-surface-variant font-medium">Preparing checkout...</p>
      </div>
    );
  }

  const { event, selections } = payload;
  const subtotal = selections.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const fees = Math.round(Math.max(50, subtotal * 0.03));
  const total = subtotal + fees;
  const totalQuantity = selections.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerEmail || !buyerPhone) {
      setError('Please fill in all attendee contact details.');
      return;
    }

    if (!user) {
      // Prompt login or sign up
      router.push('/login');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const order = await processCheckout({
        userId: user.uid,
        event,
        tierSelections: selections,
        paymentMethod,
        buyerName,
        buyerEmail,
        buyerPhone,
      });

      // Clear payload from session
      sessionStorage.removeItem('checkout_payload');

      // Redirect to payment success page
      router.push(`/payment/success?orderId=${order.id}`);
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err?.message || 'Failed to complete transaction. Please try again.');
      router.push('/payment/failed');
    } finally {
      setLoading(false);
    }
  };

  const paymentOptions: { id: PaymentMethod; name: string; desc: string; icon: string; badge?: string }[] = [
    {
      id: 'jazzcash',
      name: 'JazzCash Mobile Wallet',
      desc: 'Instant verification via JazzCash mobile app or MPIN',
      icon: 'account_balance_wallet',
      badge: 'Popular in PK',
    },
    {
      id: 'easypaisa',
      name: 'EasyPaisa Wallet / QR',
      desc: 'Pay directly using EasyPaisa account or scan code',
      icon: 'qr_code_scanner',
      badge: 'Instant',
    },
    {
      id: 'card',
      name: 'Debit / Credit Card',
      desc: 'Pakistani Visa, Mastercard, PayPak, UnionPay',
      icon: 'credit_card',
    },
    {
      id: 'bank_transfer',
      name: 'IBFT / Raast Bank Transfer',
      desc: 'Transfer directly to TicketWala automated escrow',
      icon: 'account_balance',
    },
    {
      id: 'gate',
      name: 'Pay at Gate / On Arrival',
      desc: 'Pay in cash or card at the physical event check-in counter',
      icon: 'point_of_sale',
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors mb-2"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Back to Event</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            Review & Checkout
          </h1>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <span className="material-symbols-outlined text-base shrink-0">error</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Buyer Details & Payment Selection */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          {/* Step 1: Attendee Contact Details */}
          <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-surface-variant">
              <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h3 className="font-bold text-base text-on-surface">Attendee Information</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <div className="sm:col-span-2">
                <Input
                  label="Full Name of Primary Attendee"
                  placeholder="Ali Khan"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  required
                  leftIcon={<span className="material-symbols-outlined text-lg">person</span>}
                />
              </div>

              <Input
                label="Email Address (For e-Tickets)"
                type="email"
                placeholder="ali@example.pk"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                required
                leftIcon={<span className="material-symbols-outlined text-lg">mail</span>}
              />

              <Input
                label="Pakistani Mobile Number"
                type="tel"
                placeholder="0300 1234567"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                required
                leftIcon={<span className="material-symbols-outlined text-lg">phone</span>}
              />
            </div>
            <p className="text-[11px] text-outline">
              * Digital QR passes and SMS entry confirmation will be sent to these contact details.
            </p>
          </div>

          {/* Step 2: Pakistani Payment Method */}
          <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-surface-variant">
              <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h3 className="font-bold text-base text-on-surface">Payment Method (PKR)</h3>
            </div>

            <div className="flex flex-col gap-3 mt-2">
              {paymentOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    paymentMethod === opt.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-outline-variant/40 bg-surface-container-lowest hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <input
                      type="radio"
                      name="payment_method"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="sr-only"
                    />
                    <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-on-surface">{opt.name}</span>
                        {opt.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-tertiary-container/15 text-tertiary-container">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">{opt.desc}</p>
                    </div>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === opt.id ? 'border-primary bg-primary' : 'border-outline'
                    }`}
                  >
                    {paymentMethod === opt.id && <span className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary Card */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 shadow-[0px_12px_32px_rgba(15,23,42,0.1)] flex flex-col gap-6">
            <h3 className="font-extrabold text-lg text-on-surface font-heading">
              Booking Summary
            </h3>

            {/* Event Preview snippet */}
            <div className="flex items-center gap-3 pb-4 border-b border-surface-variant">
              <img
                src={event.coverImage}
                alt={event.title}
                className="w-16 h-16 rounded-2xl object-cover shrink-0"
              />
              <div className="overflow-hidden">
                <h4 className="font-bold text-sm text-on-surface truncate">{event.title}</h4>
                <p className="text-xs text-on-surface-variant mt-0.5">{event.date}</p>
                <p className="text-xs text-outline truncate">{event.venueName}, {event.city}</p>
              </div>
            </div>

            {/* Line items */}
            <div className="flex flex-col gap-2.5">
              {selections.map((item) => (
                <div key={item.tierId} className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant font-medium">
                    {item.quantity}x {item.tierName}
                  </span>
                  <span className="font-bold text-on-surface">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="pt-4 border-t border-surface-variant flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-on-surface-variant">
                <span>Subtotal ({totalQuantity} pass{totalQuantity > 1 ? 'es' : ''})</span>
                <span className="font-bold text-on-surface">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-on-surface-variant">
                <span>Platform Ticketing Fee</span>
                <span className="font-bold text-on-surface">{formatPKR(fees)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-extrabold text-on-surface pt-3 border-t border-surface-variant">
                <span>Total Amount</span>
                <span className="text-primary text-2xl font-heading">{formatPKR(total)}</span>
              </div>
            </div>

            {/* Submit / Confirm Button */}
            <Button
              type="submit"
              variant="cta"
              size="lg"
              isLoading={loading}
              className="w-full mt-2"
              rightIcon={<span className="material-symbols-outlined text-xl">lock</span>}
            >
              Confirm & Pay {formatPKR(total)}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-outline">
              <span className="material-symbols-outlined text-sm text-emerald-600">verified</span>
              <span>Encrypted Pakistani Payment Gateway & Instant Ticket Issuance</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
