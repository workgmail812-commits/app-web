'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_PAKISTAN_CITIES } from '@/lib/mockData';

export interface SearchBarProps {
  initialQuery?: string;
  initialCity?: string;
  onSearch?: (query: string, city: string) => void;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialQuery = '',
  initialCity = 'All Cities',
  onSearch,
  className = '',
}) => {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query, city);
    } else {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (city && city !== 'All Cities') params.set('city', city);
      router.push(`/explore?${params.toString()}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full max-w-4xl mx-auto bg-surface-container-lowest/90 backdrop-blur-xl p-3 sm:p-4 rounded-2xl sm:rounded-3xl shadow-[0px_12px_32px_rgba(15,23,42,0.12)] border border-outline-variant/40 flex flex-col md:flex-row gap-3 items-center ${className}`}
    >
      {/* Search keywords */}
      <div className="w-full flex-1 relative flex items-center">
        <span className="material-symbols-outlined absolute left-4 text-outline pointer-events-none text-xl">
          search
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search concerts, festivals, tech meetups..."
          className="w-full pl-12 pr-4 py-3.5 rounded-xl sm:rounded-2xl border border-outline-variant/60 bg-surface-bright focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm text-on-surface placeholder:text-outline/70 font-medium"
        />
      </div>

      {/* Pakistani Cities dropdown */}
      <div className="w-full md:w-52 relative flex items-center">
        <span className="material-symbols-outlined absolute left-4 text-outline pointer-events-none text-xl">
          location_city
        </span>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full pl-12 pr-10 py-3.5 rounded-xl sm:rounded-2xl border border-outline-variant/60 bg-surface-bright focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm text-on-surface appearance-none cursor-pointer font-medium"
        >
          {MOCK_PAKISTAN_CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="material-symbols-outlined absolute right-4 text-outline pointer-events-none text-lg">
          expand_more
        </span>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full md:w-auto bg-primary hover:bg-primary-container text-on-primary text-sm font-bold px-8 py-3.5 rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95"
      >
        <span className="material-symbols-outlined text-xl">explore</span>
        <span>Find Events</span>
      </button>
    </form>
  );
};
