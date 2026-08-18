'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminSettingsPage() {
  const [currency, setCurrency] = useState('PKR (Rs.)');
  const [commissionRate, setCommissionRate] = useState('3.0');
  const [minFee, setMinFee] = useState('50');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="w-full max-w-4xl flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Platform Configuration & Parameters
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Adjust global system fees, Pakistani currency rules, and platform status.
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-base">check_circle</span>
          <span>System configuration updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="flex flex-col gap-6">
        {/* Financial & Fee Rules */}
        <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-6">
          <h2 className="text-base font-bold text-on-surface">Financial & Ticketing Parameters</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Default Currency"
              value={currency}
              disabled
              helperText="Locked to Pakistani Rupee (PKR)"
            />

            <Input
              label="Organizer Commission (%)"
              type="number"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
              helperText="Charged on gross ticket sales"
            />

            <Input
              label="Minimum Service Fee (PKR)"
              type="number"
              value={minFee}
              onChange={(e) => setMinFee(e.target.value)}
              helperText="Minimum per checkout in Rs."
            />
          </div>
        </div>

        {/* Operational Status */}
        <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
          <h2 className="text-base font-bold text-on-surface">System Health & Maintenance</h2>

          <label className="flex items-center justify-between cursor-pointer py-2">
            <div>
              <p className="text-xs font-bold text-on-surface">Platform Maintenance Mode</p>
              <p className="text-[11px] text-on-surface-variant">
                Temporarily pause ticket checkout while keeping event discovery readable
              </p>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="w-5 h-5 rounded text-primary focus:ring-primary/20 border-outline-variant"
            />
          </label>
        </div>

        <Button type="submit" size="md" className="self-start">
          Save System Configuration
        </Button>
      </form>
    </div>
  );
}
