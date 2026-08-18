'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const [emailUpdates, setEmailUpdates] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [eventReminders, setEventReminders] = useState(true);
  const [promoOffers, setPromoOffers] = useState(true);
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSavePreferences = () => {
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2500);
  };

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Settings & Preferences
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Manage your notification alerts, security preferences, and account controls.
        </p>
      </div>

      {savedMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-base">check_circle</span>
          <span>Preferences updated successfully!</span>
        </div>
      )}

      {/* Notification Preferences */}
      <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-6">
        <h2 className="text-base font-bold text-on-surface">Notification Alerts</h2>

        <div className="flex flex-col gap-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-xs font-bold text-on-surface">Email Ticket Confirmations</p>
              <p className="text-[11px] text-on-surface-variant">Receive digital PDF tickets and receipts via email</p>
            </div>
            <input
              type="checkbox"
              checked={emailUpdates}
              onChange={(e) => setEmailUpdates(e.target.checked)}
              className="w-5 h-5 rounded text-primary focus:ring-primary/20 border-outline-variant"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-3 border-t border-surface-variant">
            <div>
              <p className="text-xs font-bold text-on-surface">Event Day Reminders</p>
              <p className="text-[11px] text-on-surface-variant">Get notified 24 hours prior to your booked events</p>
            </div>
            <input
              type="checkbox"
              checked={eventReminders}
              onChange={(e) => setEventReminders(e.target.checked)}
              className="w-5 h-5 rounded text-primary focus:ring-primary/20 border-outline-variant"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-3 border-t border-surface-variant">
            <div>
              <p className="text-xs font-bold text-on-surface">SMS Pass Alerts</p>
              <p className="text-[11px] text-on-surface-variant">Receive gate entry SMS codes on your Pakistani mobile number</p>
            </div>
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={(e) => setSmsAlerts(e.target.checked)}
              className="w-5 h-5 rounded text-primary focus:ring-primary/20 border-outline-variant"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-3 border-t border-surface-variant">
            <div>
              <p className="text-xs font-bold text-on-surface">Promotional Offers & Early Bird Discounts</p>
              <p className="text-[11px] text-on-surface-variant">Exclusive discounted passes for concerts in your city</p>
            </div>
            <input
              type="checkbox"
              checked={promoOffers}
              onChange={(e) => setPromoOffers(e.target.checked)}
              className="w-5 h-5 rounded text-primary focus:ring-primary/20 border-outline-variant"
            />
          </label>
        </div>

        <Button size="sm" onClick={handleSavePreferences} className="self-start mt-2">
          Save Preferences
        </Button>
      </div>

      {/* Security & Account Controls */}
      <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
        <h2 className="text-base font-bold text-on-surface">Security & Session</h2>
        <div className="flex items-center justify-between py-2 border-b border-surface-variant">
          <div>
            <p className="text-xs font-bold text-on-surface">Account Email</p>
            <p className="text-[11px] text-on-surface-variant">{user?.email}</p>
          </div>
          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
            Verified
          </span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="text-xs font-bold text-on-surface">Log Out</p>
            <p className="text-[11px] text-on-surface-variant">End your active browser session on TicketWala Pakistan</p>
          </div>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
