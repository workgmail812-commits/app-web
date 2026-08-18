'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { getAllEvents } from '@/lib/services/eventService';
import { getSavedEventIds } from '@/lib/services/authService';
import { EventItem } from '@/types/event';
import { EventCard } from '@/components/common/EventCard';
import { SearchBar } from '@/components/common/SearchBar';
import { CategoryPills } from '@/components/common/CategoryPills';
import { LoadingState } from '@/components/ui/LoadingState';
import { MOCK_PAKISTAN_CITIES } from '@/lib/mockData';

export default function HomePage() {
  const { user, userProfile } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const all = await getAllEvents();
        setEvents(all);
        if (user) {
          const sIds = await getSavedEventIds(user.uid);
          setSavedIds(sIds);
        }
      } catch (err) {
        console.warn("Failed to load events:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const filteredEvents = events.filter((evt) => {
    if (selectedCity !== 'All Cities' && evt.city !== selectedCity) {
      return false;
    }
    if (selectedCategory !== 'All' && evt.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  const trendingEvents = events.filter(e => e.isTrending || e.isFeatured).slice(0, 4);

  if (loading) {
    return <LoadingState message="Discovering live events in Pakistan..." />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-container-mobile md:px-container-desktop py-8 flex flex-col gap-10">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary via-primary-container to-secondary p-6 sm:p-10 text-white shadow-card">
        <div className="relative z-10 max-w-2xl flex flex-col gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-fixed">
            Pakistan Event Discovery
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-heading leading-tight">
            Welcome back, {userProfile?.fullName || 'Explorer'}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-white/90">
            Check out what’s buzzing this week across Lahore, Karachi, and Islamabad.
          </p>

          {/* Quick Action Pills */}
          <div className="flex flex-wrap gap-2 mt-2">
            <Link
              href="/tickets"
              className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">confirmation_number</span>
              My Tickets
            </Link>
            <Link
              href="/saved"
              className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">favorite</span>
              Saved Events
            </Link>
            {userProfile?.role === 'organizer' && (
              <Link
                href="/organizer/events/create"
                className="bg-tertiary-container hover:bg-tertiary text-on-tertiary-container text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Create Event
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Global Search Bar */}
      <SearchBar />

      {/* City Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
        <span className="text-xs font-bold text-outline uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
          <span className="material-symbols-outlined text-base">location_city</span>
          City:
        </span>
        {MOCK_PAKISTAN_CITIES.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCity(c)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              selectedCity === c
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:border-primary/40'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Trending Spotlight Carousel */}
      {trendingEvents.length > 0 && selectedCity === 'All Cities' && selectedCategory === 'All' && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-error animate-pulse"></span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-on-surface font-heading">
                Trending This Week
              </h2>
            </div>
            <Link
              href="/explore"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Explore All <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {trendingEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isSavedInitial={savedIds.includes(event.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Category Pills & Feed */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-on-surface font-heading">
            {selectedCity !== 'All Cities' ? `Events in ${selectedCity}` : 'Upcoming Pakistani Events'}
          </h2>
          <CategoryPills
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </div>

        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isSavedInitial={savedIds.includes(event.id)}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-surface-container-lowest rounded-3xl border border-outline-variant/30 p-8">
            <span className="material-symbols-outlined text-4xl text-outline mb-2">event_busy</span>
            <h3 className="font-bold text-base text-on-surface">No events found</h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Try adjusting your city or category filter to discover more happenings.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
