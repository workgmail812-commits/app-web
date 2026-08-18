'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { createEvent } from '@/lib/services/eventService';
import { EventCategory, TicketTier } from '@/types/event';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { MOCK_CATEGORIES, MOCK_PAKISTAN_CITIES } from '@/lib/mockData';
import { formatPKR } from '@/lib/utils/formatters';

export default function CreateEventPage() {
  const router = useRouter();
  const { user, userProfile } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Concerts');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState(
    'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80'
  );
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('8:00 PM');
  const [endTime, setEndTime] = useState('11:30 PM');
  const [city, setCity] = useState('Lahore');
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');

  // Ticket Tiers State
  const [ticketTiers, setTicketTiers] = useState<TicketTier[]>([
    {
      id: 'tier_general',
      name: 'General Admission',
      description: 'Standard access to event arena',
      price: 2500,
      quantity: 500,
      quantitySold: 0,
      status: 'active',
    },
    {
      id: 'tier_vip',
      name: 'VIP Experience',
      description: 'Front stage VIP sofa seating & refreshments',
      price: 8000,
      quantity: 100,
      quantitySold: 0,
      status: 'active',
    },
  ]);

  const handleAddTier = () => {
    const newId = `tier_${Date.now()}`;
    setTicketTiers(prev => [
      ...prev,
      {
        id: newId,
        name: 'New Ticket Pass',
        description: 'Access pass',
        price: 1500,
        quantity: 200,
        quantitySold: 0,
        status: 'active',
      },
    ]);
  };

  const handleRemoveTier = (tierId: string) => {
    if (ticketTiers.length <= 1) return;
    setTicketTiers(prev => prev.filter(t => t.id !== tierId));
  };

  const handleTierUpdate = (tierId: string, field: keyof TicketTier, value: any) => {
    setTicketTiers(prev =>
      prev.map(t => (t.id === tierId ? { ...t, [field]: value } : t))
    );
  };

  const handleSubmit = async (publishStatus: 'published' | 'draft') => {
    if (!title || !venueName || !date) {
      setError('Please fill in all mandatory event fields.');
      return;
    }

    if (!user) {
      router.push('/login');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createEvent({
        title,
        description: description || 'No description provided.',
        coverImage: coverImage || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80',
        category,
        date,
        startDate: new Date(date).toISOString(),
        startTime,
        endTime,
        venueName,
        address: address || `${venueName}, ${city}`,
        city,
        organizerId: user.uid,
        organizerName: userProfile?.fullName || 'Organizer',
        organizerAvatar: userProfile?.avatarUrl,
        ticketTiers,
        status: publishStatus,
        isFeatured: false,
        isTrending: false,
        tags: [category, city, 'TicketWala'],
      });

      router.push('/organizer/events');
    } catch (err: any) {
      console.error('Create event error:', err);
      setError(err?.message || 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const presetImages = [
    { label: 'Live Concert / Night Arena', url: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Gourmet Food Festival', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Tech Summit / AI Expo', url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Theatre & Stage Arts', url: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=1200&q=80' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-8">
      {/* Step Progress Header */}
      <div>
        <span className="text-xs font-bold text-primary uppercase tracking-widest">
          Event Creator Wizard
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading mt-0.5">
          Host a New Pakistani Event
        </h1>

        {/* Step Indicator */}
        <div className="grid grid-cols-5 gap-2 mt-6">
          {[
            { num: 1, label: 'Basic Info' },
            { num: 2, label: 'Banner Media' },
            { num: 3, label: 'Date & Venue' },
            { num: 4, label: 'Ticket Tiers' },
            { num: 5, label: 'Review & Publish' },
          ].map((s) => (
            <div
              key={s.num}
              onClick={() => setStep(s.num)}
              className={`cursor-pointer pb-2 border-b-2 flex flex-col gap-1 transition-all ${
                step === s.num
                  ? 'border-primary text-primary font-bold'
                  : step > s.num
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-outline-variant/40 text-outline'
              }`}
            >
              <span className="text-[10px] uppercase font-bold">Step {s.num}</span>
              <span className="text-xs truncate">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <span className="material-symbols-outlined text-base shrink-0">error</span>
          <span>{error}</span>
        </div>
      )}

      {/* Wizard Content Canvas */}
      <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card">
        {/* Step 1: Basic Information */}
        {step === 1 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-bold text-on-surface">1. Basic Information</h2>

            <Input
              label="Event Title *"
              placeholder="e.g. Strings Farewell Tour Lahore"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <Select
              label="Event Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
            >
              {MOCK_CATEGORIES.filter(c => c !== 'All').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </Select>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Full Description & Highlights
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what attendees can experience, artist lineups, entrance guidelines, and timings..."
                className="w-full p-3.5 text-sm text-on-surface bg-surface-container-lowest border border-outline-variant/60 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
              />
            </div>

            <Button
              size="md"
              className="self-end"
              onClick={() => {
                if (!title) {
                  setError('Please enter an event title.');
                  return;
                }
                setError(null);
                setStep(2);
              }}
              rightIcon={<span className="material-symbols-outlined text-base">arrow_forward</span>}
            >
              Next: Banner Media
            </Button>
          </div>
        )}

        {/* Step 2: Banner Media */}
        {step === 2 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-bold text-on-surface">2. Event Media & Banner</h2>

            <Input
              label="Cover Image URL (Direct Link)"
              placeholder="https://images.unsplash.com/photo-..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              helperText="Paste any high-resolution image URL or choose a preset below"
            />

            <div>
              <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider block mb-2">
                Or Select a Curated Preset Banner
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {presetImages.map((img) => (
                  <div
                    key={img.label}
                    onClick={() => setCoverImage(img.url)}
                    className={`cursor-pointer rounded-2xl overflow-hidden border-2 transition-all group ${
                      coverImage === img.url ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant/40'
                    }`}
                  >
                    <div className="h-24 w-full bg-surface-container relative">
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                    </div>
                    <p className="p-2 text-[10px] font-bold text-on-surface truncate">{img.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview */}
            {coverImage && (
              <div className="mt-2">
                <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">Banner Preview</span>
                <div className="h-48 rounded-2xl overflow-hidden border border-outline-variant/30">
                  <img src={coverImage} alt="Preview" className="w-full h-full object-cover" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-surface-variant">
              <Button variant="outline" size="md" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button size="md" onClick={() => setStep(3)}>
                Next: Date & Location
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Date & Location */}
        {step === 3 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-bold text-on-surface">3. Date, Time & Venue</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Event Date / Text *"
                placeholder="Sat, Dec 19, 2026"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />

              <Input
                label="Start Time"
                placeholder="8:00 PM"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />

              <Input
                label="End Time"
                placeholder="11:30 PM"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="City in Pakistan"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                {MOCK_PAKISTAN_CITIES.filter(c => c !== 'All Cities').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>

              <Input
                label="Venue Name *"
                placeholder="e.g. Gaddafi Stadium / Alhamra Arts Council"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                required
              />

              <div className="sm:col-span-2">
                <Input
                  label="Detailed Street Address"
                  placeholder="e.g. Ferozepur Road, Gulberg III, Lahore"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-surface-variant">
              <Button variant="outline" size="md" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button
                size="md"
                onClick={() => {
                  if (!date || !venueName) {
                    setError('Please specify the date and venue.');
                    return;
                  }
                  setError(null);
                  setStep(4);
                }}
              >
                Next: Ticket Tiers
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Ticket Tiers */}
        {step === 4 && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-on-surface">4. Ticket Tiers & Pricing (PKR)</h2>
              <button
                type="button"
                onClick={handleAddTier}
                className="bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-base">add</span>
                <span>Add Tier</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {ticketTiers.map((tier, idx) => (
                <div
                  key={tier.id}
                  className="p-4 sm:p-5 bg-surface-container rounded-2xl border border-outline-variant/30 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-primary font-heading">
                      Tier #{idx + 1}
                    </span>
                    {ticketTiers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTier(tier.id)}
                        className="text-xs font-bold text-error hover:underline flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input
                      label="Tier Name"
                      value={tier.name}
                      onChange={(e) => handleTierUpdate(tier.id, 'name', e.target.value)}
                    />
                    <Input
                      label="Price in PKR"
                      type="number"
                      value={tier.price}
                      onChange={(e) => handleTierUpdate(tier.id, 'price', Number(e.target.value))}
                    />
                    <Input
                      label="Total Capacity (Qty)"
                      type="number"
                      value={tier.quantity}
                      onChange={(e) => handleTierUpdate(tier.id, 'quantity', Number(e.target.value))}
                    />
                  </div>

                  <Input
                    label="Tier Benefits / Description"
                    value={tier.description || ''}
                    onChange={(e) => handleTierUpdate(tier.id, 'description', e.target.value)}
                    placeholder="e.g. Stage front view, complimentary energy drink"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-surface-variant">
              <Button variant="outline" size="md" onClick={() => setStep(3)}>
                Back
              </Button>
              <Button size="md" onClick={() => setStep(5)}>
                Next: Review & Publish
              </Button>
            </div>
          </div>
        )}

        {/* Step 5: Review & Publish */}
        {step === 5 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-bold text-on-surface">5. Review Event Summary</h2>

            {/* Summary preview */}
            <div className="p-6 bg-surface-container rounded-3xl border border-outline-variant/30 flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <img
                  src={coverImage}
                  alt={title}
                  className="w-24 h-24 rounded-2xl object-cover shrink-0"
                />
                <div>
                  <span className="text-xs font-bold text-primary">{category} • {city}</span>
                  <h3 className="text-xl font-extrabold text-on-surface font-heading">{title}</h3>
                  <p className="text-xs text-on-surface-variant mt-1">
                    {date} ({startTime} - {endTime})
                  </p>
                  <p className="text-xs text-on-surface-variant">{venueName}, {address}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-surface-variant">
                <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider mb-2">
                  Configured Ticket Passes:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ticketTiers.map((tier) => (
                    <div
                      key={tier.id}
                      className="p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/30 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-on-surface">{tier.name}</span>
                        <p className="text-[11px] text-outline">{tier.quantity} seats total</p>
                      </div>
                      <span className="font-extrabold text-primary">{formatPKR(tier.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-surface-variant">
              <Button variant="outline" size="md" onClick={() => setStep(4)}>
                Back to Edit
              </Button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="md"
                  isLoading={loading}
                  onClick={() => handleSubmit('draft')}
                  className="flex-1 sm:flex-none"
                >
                  Save as Draft
                </Button>
                <Button
                  variant="cta"
                  size="md"
                  isLoading={loading}
                  onClick={() => handleSubmit('published')}
                  className="flex-1 sm:flex-none"
                  rightIcon={<span className="material-symbols-outlined text-base">rocket_launch</span>}
                >
                  Publish Live Event
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
