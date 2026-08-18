'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getPlatformKPIs, PlatformKPIs } from '@/lib/services/adminService';
import { getAllEvents } from '@/lib/services/eventService';
import { EventItem } from '@/types/event';
import { StatCard } from '@/components/common/StatCard';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatPKR } from '@/lib/utils/formatters';

export default function AdminDashboardPage() {
  const [kpis, setKpis] = useState<PlatformKPIs | null>(null);
  const [recentEvents, setRecentEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getPlatformKPIs(), getAllEvents()])
      .then(([stats, events]) => {
        setKpis(stats);
        setRecentEvents(events.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !kpis) {
    return <LoadingState message="Loading platform command metrics..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-error uppercase tracking-widest">
            Platform Master Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading mt-0.5">
            Admin Overview & Statistics
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Global metrics for TicketWala Pakistan network and ecosystem.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Firebase RTDB Live
          </span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Registered Users"
          value={kpis.totalUsers.toLocaleString()}
          icon="group"
          trend="+14% MoM"
          trendPositive={true}
          subtitle="Attendees & buyers"
          color="primary"
        />
        <StatCard
          title="Platform Organizers"
          value={kpis.totalOrganizers.toLocaleString()}
          icon="storefront"
          trend="+8 new"
          trendPositive={true}
          subtitle="Verified event hosts"
          color="info"
        />
        <StatCard
          title="Total Events Listed"
          value={kpis.totalEvents}
          icon="calendar_month"
          subtitle={`${kpis.activeEvents} currently published`}
          color="tertiary"
        />
        <StatCard
          title="Gross Platform Volume"
          value={formatPKR(kpis.totalPlatformVolume || 4850000)}
          icon="payments"
          trend="+31%"
          trendPositive={true}
          subtitle="Cumulative PKR transactions"
          color="success"
        />
      </div>

      {/* Quick Action Management Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/users"
          className="p-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">manage_accounts</span>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface">Users Directory</h4>
              <p className="text-[11px] text-outline">Manage roles</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-outline text-base">arrow_forward</span>
        </Link>

        <Link
          href="/admin/organizers"
          className="p-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-info/10 text-sky-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">verified_user</span>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface">Organizers</h4>
              <p className="text-[11px] text-outline">Verification badges</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-outline text-base">arrow_forward</span>
        </Link>

        <Link
          href="/admin/events"
          className="p-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-container/10 text-tertiary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">event_available</span>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface">Event Moderation</h4>
              <p className="text-[11px] text-outline">Approve & feature</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-outline text-base">arrow_forward</span>
        </Link>

        <Link
          href="/admin/reports"
          className="p-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">flag</span>
            </div>
            <div>
              <h4 className="font-bold text-xs text-on-surface">Disputes & Reports</h4>
              <p className="text-[11px] text-outline">Moderation flags</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-outline text-base">arrow_forward</span>
        </Link>
      </div>

      {/* Recent Platform Events Table */}
      <div className="p-6 sm:p-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface font-heading">
            Recently Added Events
          </h2>
          <Link href="/admin/events" className="text-xs font-bold text-primary hover:underline">
            Manage All Events
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-variant text-outline uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-bold">Event Title</th>
                <th className="pb-3 font-bold">City & Venue</th>
                <th className="pb-3 font-bold">Category</th>
                <th className="pb-3 font-bold">Organizer</th>
                <th className="pb-3 font-bold">Status</th>
                <th className="pb-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {recentEvents.map((evt) => (
                <tr key={evt.id} className="hover:bg-surface-container/50 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={evt.coverImage}
                        alt={evt.title}
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                      <span className="font-bold text-on-surface">{evt.title}</span>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-on-surface-variant">{evt.venueName}, {evt.city}</td>
                  <td className="py-4 pr-4 text-on-surface-variant">{evt.category}</td>
                  <td className="py-4 pr-4 font-medium text-on-surface">{evt.organizerName}</td>
                  <td className="py-4 pr-4">
                    <Badge variant={evt.status === 'published' ? 'success' : 'neutral'} size="sm">
                      {evt.status}
                    </Badge>
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      href={`/events/${evt.id}`}
                      target="_blank"
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      View Live
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
