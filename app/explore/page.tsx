'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getAllEvents } from '@/lib/services/eventService';
import { getSavedEventIds } from '@/lib/services/authService';
import { useAuth } from '@/lib/context/AuthContext';
import { EventItem } from '@/types/event';
import { EventCard } from '@/components/common/EventCard';
import { CategoryPills } from '@/components/common/CategoryPills';
import { LoadingState } from '@/components/ui/LoadingState';
import { MOCK_PAKISTAN_CITIES } from '@/lib/mockData';

function ExploreContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const initialQ = searchParams.get('q') || '';
  const initialCity = searchParams.get('city') || 'All Cities';
  const initialCategory = searchParams.get('category') || 'All';

  const [query, setQuery] = useState(initialQ);
  const [city, setCity] = useState(initialCity);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'soonest' | 'price_low' | 'price_high' | 'trending'>('soonest');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const events = await getAllEvents();
        setAllEvents(events);
        if (user) {
          const sIds = await getSavedEventIds(user.uid);
          setSavedIds(sIds);
        }
      } catch (e) {
        console.warn("Failed to load explore events:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  // Sync url params if they change
  useEffect(() => {
    if (searchParams.get('q')) setQuery(searchParams.get('q') || '');
    if (searchParams.get('city')) setCity(searchParams.get('city') || 'All Cities');
    if (searchParams.get('category')) setCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  // Filter & Sort Logic
  const filteredEvents = allEvents.filter((evt) => {
    if (city !== 'All Cities' && evt.city !== city) return false;
    if (category !== 'All' && evt.category !== category) return false;
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      const match =
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.venueName.toLowerCase().includes(q) ||
        evt.city.toLowerCase().includes(q) ||
        evt.tags?.some(t => t.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const sortedEvents = [...filteredEvents].sort((a, b) => {
    const minPriceA = a.ticketTiers?.length ? Math.min(...a.ticketTiers.map(t => t.price)) : 0;
    const minPriceB = b.ticketTiers?.length ? Math.min(...b.ticketTiers.map(t => t.price)) : 0;

    if (sortBy === 'price_low') return minPriceA - minPriceB;
    if (sortBy === 'price_high') return minPriceB - minPriceA;
    if (sortBy === 'trending') return (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0);
    // Soonest
    return new Date(a.startDate || a.date).getTime() - new Date(b.startDate || b.date).getTime();
  });

  const resetFilters = () => {
    setQuery('');
    setCity('All Cities');
    setCategory('All');
    setSortBy('soonest');
  };

  if (loading) {
    return <LoadingState message="Searching live Pakistani events..." />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-on-surface font-heading">
          Explore Pakistani Events
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Discover music concerts, food festivals, tech expos, and theatrical dramas.
        </p>
      </div>

      {/* Filter Control Bar */}
      <div className="flex flex-col gap-4 bg-surface-container-lowest p-4 sm:p-6 rounded-3xl border border-outline-variant/40 shadow-card">
        {/* Search input and City Selector */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by artist, event title, venue..."
              className="w-full pl-11 pr-4 py-3 text-sm text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3.5 text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            )}
          </div>

          <div className="md:col-span-3 relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
              location_city
            </span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full pl-11 pr-8 py-3 text-sm text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40 appearance-none cursor-pointer"
            >
              {MOCK_PAKISTAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-3 text-outline pointer-events-none text-base">
              expand_more
            </span>
          </div>

          <div className="md:col-span-3 relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
              sort
            </span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="w-full pl-11 pr-8 py-3 text-sm text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40 appearance-none cursor-pointer"
            >
              <option value="soonest">Sort: Date (Soonest)</option>
              <option value="price_low">Sort: Price (Low to High)</option>
              <option value="price_high">Sort: Price (High to Low)</option>
              <option value="trending">Sort: Most Trending</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 text-outline pointer-events-none text-base">
              expand_more
            </span>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="pt-2 border-t border-surface-variant flex items-center justify-between gap-4">
          <CategoryPills
            selectedCategory={category}
            onSelectCategory={setCategory}
            className="flex-1"
          />
          {(query || city !== 'All Cities' || category !== 'All') && (
            <button
              onClick={resetFilters}
              className="text-xs font-bold text-error hover:underline shrink-0 flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">restart_alt</span>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
          Showing {sortedEvents.length} {sortedEvents.length === 1 ? 'event' : 'events'}
          {city !== 'All Cities' ? ` in ${city}` : ' across Pakistan'}
        </span>
      </div>

      {/* Events Grid or Empty State */}
      {sortedEvents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedEvents.map((evt) => (
            <EventCard
              key={evt.id}
              event={evt}
              isSavedInitial={savedIds.includes(evt.id)}
            />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-surface-container-lowest rounded-3xl border border-outline-variant/30 p-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-3xl">search_off</span>
          </div>
          <h3 className="text-lg font-bold text-on-surface">No events match your criteria</h3>
          <p className="text-xs text-on-surface-variant max-w-sm mt-1">
            We couldn’t find any events matching your selected filters. Try searching another keyword or reset filters.
          </p>
          <button
            onClick={resetFilters}
            className="mt-6 bg-primary text-on-primary text-xs font-bold px-6 py-2.5 rounded-xl shadow-md hover:bg-primary-container transition-all"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<LoadingState message="Loading explore page..." />}>
      <ExploreContent />
    </Suspense>
  );
}
