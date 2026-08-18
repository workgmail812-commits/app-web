'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getUserTickets } from '@/lib/services/ticketService';
import { TicketItem } from '@/types/ticket';
import { TicketCard } from '@/components/common/TicketCard';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';

export default function TicketsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'active' | 'past'>('active');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      setLoading(true);
      getUserTickets(user.uid)
        .then((t) => setTickets(t))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const activeTickets = tickets.filter(t => t.status === 'valid');
  const pastTickets = tickets.filter(t => t.status !== 'valid');
  const displayTickets = tab === 'active' ? activeTickets : pastTickets;

  if (authLoading || loading) {
    return <LoadingState message="Loading your digital event passes..." />;
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            My Event Passes
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Access your verified QR tickets and check-in codes anytime.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center p-1 bg-surface-container rounded-2xl border border-outline-variant/30 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setTab('active')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              tab === 'active'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Active Passes ({activeTickets.length})
          </button>
          <button
            onClick={() => setTab('past')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              tab === 'past'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Past & Used ({pastTickets.length})
          </button>
        </div>
      </div>

      {/* Tickets List */}
      {displayTickets.length > 0 ? (
        <div className="flex flex-col gap-4">
          {displayTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={tab === 'active' ? 'No active tickets' : 'No past tickets found'}
          description={
            tab === 'active'
              ? 'You do not have any upcoming event passes. Explore exciting concerts and festivals across Pakistan to book your spot!'
              : 'You have not attended any previous events with this account.'
          }
          actionText={tab === 'active' ? 'Discover Events' : undefined}
          onAction={tab === 'active' ? () => router.push('/explore') : undefined}
          icon="confirmation_number"
        />
      )}
    </div>
  );
}
