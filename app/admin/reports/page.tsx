'use client';

import React, { useState, useEffect } from 'react';
import { getAllReports, updateReportStatus } from '@/lib/services/adminService';
import { PlatformReport } from '@/types/report';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';

export default function AdminReportsPage() {
  const [reports, setReports] = useState<PlatformReport[]>([
    {
      id: 'rep_1',
      targetType: 'event',
      targetId: 'evt_sample',
      targetTitle: 'Fake Concert Ticket Reseller',
      reason: 'Unauthorized secondary ticket scalping at inflated PKR price',
      details: 'Organizer has posted tickets for a private university event without sanction.',
      reporterId: 'user_123',
      reporterEmail: 'hamza@example.pk',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rep_2',
      targetType: 'organizer',
      targetId: 'org_fake',
      targetTitle: 'Delayed Food Stall Refund',
      reason: 'Refund dispute after festival reschedule',
      details: 'Customer requested PKR refund after date change to next weekend.',
      reporterId: 'user_456',
      reporterEmail: 'sana@example.pk',
      status: 'reviewed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getAllReports()
      .then((items) => {
        if (items.length > 0) setReports(items);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleResolve = async (reportId: string, status: PlatformReport['status']) => {
    setResolvingId(reportId);
    try {
      await updateReportStatus(reportId, status);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status } : r))
      );
    } catch (e) {
      console.warn("Failed to resolve report:", e);
    } finally {
      setResolvingId(null);
    }
  };

  if (loading) {
    return <LoadingState message="Loading moderation flags..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          User Reports & Disputes
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Review community flags, refund disputes, and organizer conduct reports.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col sm:flex-row items-start justify-between gap-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-error/10 text-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">flag</span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-on-surface">{rep.targetTitle}</h3>
                  <Badge
                    variant={rep.status === 'pending' ? 'trending' : 'success'}
                    size="sm"
                  >
                    {rep.status}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-error mt-0.5">{rep.reason}</p>
                <p className="text-xs text-on-surface-variant mt-2 leading-relaxed bg-surface-container p-3 rounded-xl">
                  {rep.details}
                </p>
                <div className="flex items-center gap-4 text-[11px] text-outline mt-3">
                  <span>Reporter: {rep.reporterEmail}</span>
                  <span>Target Type: {rep.targetType}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {rep.status !== 'resolved' && (
                <Button
                  size="sm"
                  variant="primary"
                  isLoading={resolvingId === rep.id}
                  onClick={() => handleResolve(rep.id, 'resolved')}
                >
                  Mark Resolved
                </Button>
              )}
              {rep.status !== 'dismissed' && (
                <Button
                  size="sm"
                  variant="outline"
                  isLoading={resolvingId === rep.id}
                  onClick={() => handleResolve(rep.id, 'dismissed')}
                >
                  Dismiss
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
