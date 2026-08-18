import React from 'react';
import Link from 'next/link';
import { getAllEvents } from '@/lib/services/eventService';
import { SearchBar } from '@/components/common/SearchBar';
import { EventCard } from '@/components/common/EventCard';
import { EventGrid } from '@/components/common/EventGrid';

export const revalidate = 60; // ISR 60s

export default async function LandingPage() {
  const allEvents = await getAllEvents();
  const featuredEvents = allEvents.filter(e => e.isFeatured || e.isTrending).slice(0, 6);
  const regularEvents = allEvents.slice(0, 6);

  const categories = [
    { name: 'Concerts', icon: 'music_note', desc: 'Live music & arena tours', color: 'from-purple-500 to-indigo-600' },
    { name: 'Food & Dining', icon: 'restaurant', desc: 'Street food galas & festivals', color: 'from-amber-500 to-orange-600' },
    { name: 'Technology', icon: 'terminal', desc: 'AI summits & developer meetups', color: 'from-blue-500 to-cyan-600' },
    { name: 'Nightlife', icon: 'nightlife', desc: 'Club nights & DJ sets', color: 'from-pink-500 to-rose-600' },
    { name: 'Festivals', icon: 'celebration', desc: 'Cultural & heritage melas', color: 'from-emerald-500 to-teal-600' },
    { name: 'Theatre & Arts', icon: 'theater_comedy', desc: 'Urdu drama & exhibitions', color: 'from-violet-500 to-purple-600' },
    { name: 'Sports', icon: 'sports_cricket', desc: 'Cricket matches & marathons', color: 'from-red-500 to-amber-600' },
    { name: 'Corporate', icon: 'business_center', desc: 'Conferences & startup expos', color: 'from-slate-600 to-slate-800' },
  ];

  const cities = [
    {
      name: 'Lahore',
      tag: 'Heart of Culture',
      count: '35+ Events',
      image: 'https://images.unsplash.com/photo-1598880940371-c756e015fea1?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Karachi',
      tag: 'City of Lights',
      count: '48+ Events',
      image: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Islamabad',
      tag: 'The Capital Hub',
      count: '24+ Events',
      image: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Rawalpindi',
      tag: 'Heritage & Food',
      count: '16+ Events',
      image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <div className="w-full flex flex-col items-center overflow-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-[75vh] flex flex-col justify-center items-center px-container-margin-mobile md:px-container-margin-desktop overflow-hidden pt-8 pb-16">
        {/* Background Image with Glass Overlay */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1920&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-surface/60 via-surface/85 to-background backdrop-blur-sm" />
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto text-center flex flex-col gap-6 mt-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mx-auto shadow-sm backdrop-blur-md">
            <span className="material-symbols-outlined text-sm">bolt</span>
            <span>Pakistan’s #1 Live Entertainment & Ticketing Network</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-on-surface tracking-tight font-heading leading-tight">
            Discover What’s <br className="hidden sm:inline" />
            <span className="text-primary bg-gradient-to-r from-primary via-primary-container to-tertiary-container bg-clip-text text-transparent">
              Happening Around You
            </span>
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto font-medium">
            Experience the pulse of the city. Find premium concerts, tech summits, food festivals, and exclusive experiences across Pakistan.
          </p>

          {/* Search Bento Box */}
          <div className="w-full mt-4">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Featured Highlights Section */}
      <section className="w-full px-container-margin-mobile md:px-container-margin-desktop py-12 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-error animate-ping"></span>
              <span className="text-xs font-bold text-error uppercase tracking-widest">Trending Now</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface mt-1 font-heading">
              Featured Highlights
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              Don’t miss out on the most anticipated events across Pakistan.
            </p>
          </div>
          <Link
            href="/explore"
            className="hidden sm:flex items-center gap-1 text-sm font-bold text-primary hover:text-primary-container transition-colors"
          >
            <span>View All</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </div>

        <EventGrid events={featuredEvents} />
      </section>

      {/* Explore by Category Section */}
      <section className="w-full px-container-margin-mobile md:px-container-margin-desktop py-16 bg-surface-container-low/70 border-y border-outline-variant/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
              Explore by Category
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-2">
              Whatever your vibe, find the perfect event tailored for you.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col items-center text-center p-6 bg-surface-container-lowest rounded-2xl sm:rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary group-hover:text-on-primary transition-all shadow-sm">
                  <span className="material-symbols-outlined text-3xl">{cat.icon}</span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-on-surface group-hover:text-primary transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-outline mt-1 line-clamp-1">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pakistani Cities Section */}
      <section className="w-full px-container-margin-mobile md:px-container-margin-desktop py-16 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            Major Pakistani Hubs
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-2">
            Explore active happenings in top metropolitan cities across Pakistan.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cities.map((city) => (
            <Link
              key={city.name}
              href={`/explore?city=${encodeURIComponent(city.name)}`}
              className="group relative h-72 rounded-3xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
            >
              <img
                src={city.image}
                alt={city.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="text-[11px] font-bold text-secondary-fixed uppercase tracking-wider">
                  {city.tag}
                </span>
                <h3 className="text-xl font-extrabold font-heading mt-0.5">{city.name}</h3>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/20">
                  <span className="text-xs font-semibold text-white/90">{city.count}</span>
                  <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Value Props */}
      <section className="w-full px-container-margin-mobile md:px-container-margin-desktop py-16 bg-surface-container-low/70 border-t border-outline-variant/30">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl">qr_code_2</span>
            </div>
            <h3 className="font-bold text-base text-on-surface mb-2">Instant QR Entry</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              No paper tickets needed. Access verified digital passes instantly on your phone with high-speed gate scanning.
            </p>
          </div>

          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card">
            <div className="w-12 h-12 rounded-2xl bg-tertiary-container/10 text-tertiary-container flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl">payments</span>
            </div>
            <h3 className="font-bold text-base text-on-surface mb-2">Pakistani Payment Options</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Pay smoothly with JazzCash, EasyPaisa, Pakistani Visa/Mastercard debit cards, direct bank transfer, or at gate.
            </p>
          </div>

          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl">verified_user</span>
            </div>
            <h3 className="font-bold text-base text-on-surface mb-2">100% Verified Organizers</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Every event is verified to guarantee authentic tickets, transparent pricing in PKR, and reliable customer support.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Organizer Banner */}
      <section className="w-full px-container-margin-mobile md:px-container-margin-desktop py-16 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary via-primary-container to-secondary p-8 sm:p-14 text-white shadow-card flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-fixed">
              For Event Organizers
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold font-heading mt-2 leading-tight">
              Host Your Next Sold-Out Event on TicketWala
            </h2>
            <p className="text-sm text-white/85 mt-3 leading-relaxed">
              Manage ticket tiers, track real-time revenue in PKR, view attendee rosters, and scan QR codes seamlessly.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <Link
              href="/signup"
              className="bg-tertiary-container hover:bg-tertiary text-on-tertiary-container font-bold text-sm px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all text-center"
            >
              Start Hosting Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
