'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { updateUserProfile } from '@/lib/services/authService';
import { getUserTickets } from '@/lib/services/ticketService';
import { getUserOrders } from '@/lib/services/orderService';
import { getSavedEventIds } from '@/lib/services/authService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { MOCK_PAKISTAN_CITIES } from '@/lib/mockData';

export default function ProfilePage() {
  const router = useRouter();
  const { user, userProfile, refreshProfile, loading: authLoading } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const [ticketCount, setTicketCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (userProfile) {
      setFullName(userProfile.fullName || '');
      setPhone(userProfile.phone || '');
      setCity(userProfile.city || 'Lahore');
      setBio(userProfile.bio || '');
    }

    if (user) {
      Promise.all([
        getUserTickets(user.uid),
        getUserOrders(user.uid),
        getSavedEventIds(user.uid),
      ]).then(([tickets, orders, saved]) => {
        setTicketCount(tickets.length);
        setOrderCount(orders.length);
        setSavedCount(saved.length);
      });
    }
  }, [user, userProfile, authLoading, router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSuccessMsg(false);

    try {
      await updateUserProfile(user.uid, {
        fullName,
        phone,
        city,
        bio,
      });
      await refreshProfile();
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
    } catch (err) {
      console.warn("Failed to update profile:", err);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return <LoadingState message="Loading your profile..." />;
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      {/* Profile Header Card */}
      <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-primary to-primary-container text-on-primary flex items-center justify-center font-extrabold text-3xl shadow-md uppercase shrink-0">
          {userProfile?.fullName?.[0] || user?.email?.[0] || 'U'}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
            <h1 className="text-2xl font-extrabold text-on-surface font-heading">
              {userProfile?.fullName || 'User Profile'}
            </h1>
            <Badge variant="primary" size="sm" className="self-center sm:self-auto capitalize">
              {userProfile?.role || 'Attendee'}
            </Badge>
          </div>
          <p className="text-xs text-on-surface-variant">{user?.email}</p>
          <p className="text-xs text-outline mt-1 flex items-center justify-center sm:justify-start gap-1">
            <span className="material-symbols-outlined text-sm">location_city</span>
            <span>{userProfile?.city || 'Lahore'}, Pakistan</span>
          </p>

          {/* Quick User Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-surface-variant max-w-md">
            <div className="text-center sm:text-left">
              <span className="text-lg font-extrabold text-primary font-heading">{ticketCount}</span>
              <p className="text-[11px] text-on-surface-variant">Tickets</p>
            </div>
            <div className="text-center sm:text-left">
              <span className="text-lg font-extrabold text-primary font-heading">{orderCount}</span>
              <p className="text-[11px] text-on-surface-variant">Orders</p>
            </div>
            <div className="text-center sm:text-left">
              <span className="text-lg font-extrabold text-primary font-heading">{savedCount}</span>
              <p className="text-[11px] text-on-surface-variant">Saved</p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card">
        <h2 className="text-lg font-bold text-on-surface mb-6">Account & Personal Details</h2>

        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>Profile successfully updated!</span>
          </div>
        )}

        <form onSubmit={handleUpdate} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              leftIcon={<span className="material-symbols-outlined text-lg">person</span>}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="0300 1234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<span className="material-symbols-outlined text-lg">phone</span>}
            />

            <div className="sm:col-span-2">
              <Select
                label="City in Pakistan"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                leftIcon={<span className="material-symbols-outlined text-lg">location_city</span>}
              >
                {MOCK_PAKISTAN_CITIES.filter(c => c !== 'All Cities').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-2">
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Bio / About Me
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other event-goers a bit about yourself..."
              className="w-full p-3.5 text-sm text-on-surface bg-surface-container-lowest border border-outline-variant/60 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
            />
          </div>

          <Button
            type="submit"
            size="md"
            isLoading={saving}
            className="self-start mt-4"
          >
            Save Changes
          </Button>
        </form>
      </div>
    </div>
  );
}
