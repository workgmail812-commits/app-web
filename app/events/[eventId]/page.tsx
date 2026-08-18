'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getEventById } from '@/lib/services/eventService';
import { getSavedEventIds, toggleSaveEvent } from '@/lib/services/authService';
import { useAuth } from '@/lib/context/AuthContext';
import { EventItem } from '@/types/event';
import { TicketTierCard } from '@/components/common/TicketTierCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatPKR } from '@/lib/utils/formatters';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;
  const { user } = useAuth();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tierQuantities, setTierQuantities] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const evt = await getEventById(eventId);
        setEvent(evt);
        if (evt && evt.ticketTiers) {
          const initialQ: Record<string, number> = {};
          evt.ticketTiers.forEach(t => {
            initialQ[t.id] = 0;
          });
          setTierQuantities(initialQ);
        }
        if (user) {
          const saved = await getSavedEventIds(user.uid);
          setIsSaved(saved.includes(eventId));
        }
      } catch (e) {
        console.warn("Failed to load event details:", e);
      } finally {
        setLoading(false);
      }
    }
    if (eventId) load();
  }, [eventId, user]);

  const handleQuantityChange = (tierId: string, qty: number) => {
    setTierQuantities(prev => ({
      ...prev,
      [tierId]: qty,
    }));
  };

  const handleSaveToggle = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSaving(true);
    try {
      const newState = await toggleSaveEvent(user.uid, eventId);
      setIsSaved(newState);
    } catch (e) {
      console.warn("Failed to toggle save:", e);
    } finally {
      setSaving(false);
    }
  };

  const totalTickets = Object.values(tierQuantities).reduce((a, b) => a + b, 0);

  const subtotal = event?.ticketTiers
    ? event.ticketTiers.reduce((sum, tier) => {
        const qty = tierQuantities[tier.id] || 0;
        return sum + tier.price * qty;
      }, 0)
    : 0;

  const handleProceedToCheckout = () => {
    if (!event) return;
    if (totalTickets === 0) return;

    const selections = Object.entries(tierQuantities)
      .filter(([_, qty]) => qty > 0)
      .map(([tierId, qty]) => {
        const tier = event.ticketTiers.find(t => t.id === tierId);
        return {
          tierId,
          tierName: tier?.name || 'Ticket',
          price: tier?.price || 0,
          quantity: qty,
        };
      });

    // Store in session storage for checkout retrieval
    sessionStorage.setItem(
      'checkout_payload',
      JSON.stringify({
        event,
        selections,
      })
    );

    router.push('/checkout');
  };

  if (loading) {
    return <LoadingState message="Loading event details & ticket tiers..." />;
  }

  if (!event) {
    return (
      <div className="w-full max-w-2xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold text-on-surface">Event not found</h2>
        <p className="text-xs text-on-surface-variant mt-2 mb-6">
          The event you are looking for might have ended or does not exist.
        </p>
        <Link
          href="/explore"
          className="bg-primary text-on-primary text-xs font-bold px-6 py-3 rounded-xl"
        >
          Explore All Events
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-10">
      {/* Back button & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>Back to Discovery</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveToggle}
            disabled={saving}
            className={`p-2.5 rounded-2xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
              isSaved
                ? 'bg-rose-50 border-rose-200 text-error shadow-sm'
                : 'bg-surface-container-lowest border-outline-variant/40 text-on-surface hover:border-primary/40'
            }`}
          >
            <span
              className={`material-symbols-outlined text-lg ${
                isSaved ? 'text-error fill-1' : 'text-on-surface'
              }`}
            >
              favorite
            </span>
            <span>{isSaved ? 'Saved' : 'Save Event'}</span>
          </button>
        </div>
      </div>

      {/* Hero Banner with Cover Image */}
      <div className="relative w-full h-64 sm:h-96 md:h-[450px] rounded-3xl overflow-hidden shadow-card border border-outline-variant/30 bg-surface-container">
        <img
          src={event.coverImage || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80'}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-surface/80 via-transparent to-black/20" />

        {/* Floating Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <Badge variant="primary" className="bg-white text-primary border-none shadow-md">
            {event.category}
          </Badge>
          {event.isTrending && (
            <Badge variant="trending" className="bg-white text-error border-none shadow-md">
              Trending
            </Badge>
          )}
        </div>

        {/* Bottom Banner Info */}
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <span className="text-xs font-bold text-secondary-fixed uppercase tracking-wider">
            {event.city}, Pakistan
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold font-heading mt-1 leading-tight">
            {event.title}
          </h1>
        </div>
      </div>

      {/* Main Content & Ticketing Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Event Details & Logistics */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          {/* Key Quick Info Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl">calendar_today</span>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-outline">Date & Time</span>
                <p className="text-sm font-bold text-on-surface mt-0.5">{event.date}</p>
                <p className="text-xs text-on-surface-variant">{event.startTime} - {event.endTime || 'Late'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl">location_on</span>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-outline">Venue & City</span>
                <p className="text-sm font-bold text-on-surface mt-0.5">{event.venueName}</p>
                <p className="text-xs text-on-surface-variant">{event.address}, {event.city}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <h2 className="text-xl font-extrabold text-on-surface font-heading">About This Event</h2>
            <div className="text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
              {event.description}
            </div>

            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-4 border-t border-surface-variant">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-surface-container text-on-surface-variant border border-outline-variant/30"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Organizer Info Card */}
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary-container/20 overflow-hidden border border-outline-variant/30 flex items-center justify-center shrink-0">
                {event.organizerAvatar ? (
                  <img
                    src={event.organizerAvatar}
                    alt={event.organizerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="material-symbols-outlined text-2xl text-primary">store</span>
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-outline">Organized by</span>
                <h4 className="text-base font-bold text-on-surface flex items-center gap-1.5">
                  {event.organizerName}
                  <span className="material-symbols-outlined text-primary text-base fill-1" title="Verified Organizer">
                    verified
                  </span>
                </h4>
                <p className="text-xs text-on-surface-variant">Verified TicketWala Partner</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Ticket Selection & Checkout */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-3xl border border-outline-variant/40 shadow-[0px_12px_32px_rgba(15,23,42,0.1)] flex flex-col gap-6">
            <div>
              <h3 className="text-xl font-extrabold text-on-surface font-heading">
                Select Your Tickets
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Choose ticket passes and quantities in PKR
              </p>
            </div>

            {/* Ticket Tier List */}
            <div className="flex flex-col gap-3">
              {event.ticketTiers && event.ticketTiers.length > 0 ? (
                event.ticketTiers.map((tier) => (
                  <TicketTierCard
                    key={tier.id}
                    tier={tier}
                    quantity={tierQuantities[tier.id] || 0}
                    onQuantityChange={(qty) => handleQuantityChange(tier.id, qty)}
                  />
                ))
              ) : (
                <p className="text-xs text-on-surface-variant">
                  No ticket tiers currently active.
                </p>
              )}
            </div>

            {/* Order Summary Breakdown */}
            {totalTickets > 0 && (
              <div className="pt-4 border-t border-surface-variant flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Selected Passes</span>
                  <span className="font-bold text-on-surface">{totalTickets} ticket(s)</span>
                </div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="font-bold text-on-surface">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-base font-extrabold text-on-surface pt-2 border-t border-surface-variant">
                  <span>Estimated Total</span>
                  <span className="text-primary text-xl font-heading">{formatPKR(subtotal)}</span>
                </div>
              </div>
            )}

            {/* Checkout Action Button */}
            <Button
              variant="cta"
              size="lg"
              onClick={handleProceedToCheckout}
              disabled={totalTickets === 0}
              className="w-full"
              rightIcon={<span className="material-symbols-outlined text-lg">arrow_forward</span>}
            >
              {totalTickets > 0 ? `Checkout (${formatPKR(subtotal)})` : 'Select Tickets'}
            </Button>

            <p className="text-[11px] text-center text-outline">
              🔒 Instant QR tickets issued upon confirmation. 100% money-back guarantee on cancelled events.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
