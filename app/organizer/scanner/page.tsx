'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getEventsByOrganizer } from '@/lib/services/eventService';
import { verifyAndCheckInTicket, VerificationResult } from '@/lib/services/ticketService';
import { EventItem } from '@/types/event';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';

function ScannerContent() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') || 'all';

  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [manualCode, setManualCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [scanHistory, setScanHistory] = useState<{ code: string; result: VerificationResult; time: string }[]>([]);
  const [cameraActive, setCameraActive] = useState(true);

  useEffect(() => {
    if (user) {
      getEventsByOrganizer(user.uid).then((items) => {
        setEvents(items);
      });
    }
  }, [user]);

  const handleVerify = async (codeToVerify: string) => {
    if (!codeToVerify.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const activeEventFilter = selectedEventId !== 'all' ? selectedEventId : undefined;
      const res = await verifyAndCheckInTicket(codeToVerify, activeEventFilter);
      setResult(res);

      setScanHistory((prev) => [
        {
          code: codeToVerify.trim().toUpperCase(),
          result: res,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
        ...prev.slice(0, 9),
      ]);

      if (res.success) {
        setManualCode('');
      }
    } catch (e: any) {
      setResult({
        success: false,
        message: e?.message || 'Verification failed. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(manualCode);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-primary uppercase tracking-widest">
            TicketWala Gate Pass Validation
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading mt-0.5">
            QR Scanner & Check-In Console
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Scan attendee QR codes or enter manual ticket passes for admission.
          </p>
        </div>

        {/* Event Scope Dropdown */}
        <div className="w-full sm:w-64 relative flex items-center self-start sm:self-auto">
          <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
            event
          </span>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full pl-11 pr-8 py-2.5 text-xs text-on-surface bg-surface-container-lowest border border-outline-variant/40 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer"
          >
            <option value="all">Valid for All My Events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
          <span className="material-symbols-outlined absolute right-3 text-outline pointer-events-none text-base">
            expand_more
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Camera Viewport & Manual Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Scanner Viewport Simulation / UI */}
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col items-center">
            <div className="relative w-full aspect-square max-w-sm rounded-2xl overflow-hidden bg-on-surface flex flex-col items-center justify-center text-white p-6 shadow-inner">
              {/* Scan Crosshair Box */}
              <div className="relative w-56 h-56 border-2 border-dashed border-primary-fixed rounded-2xl flex flex-col items-center justify-center">
                {/* Laser animation bar */}
                <div className="absolute left-2 right-2 h-0.5 bg-primary shadow-[0_0_8px_#4648d4] animate-bounce top-1/2" />
                <span className="material-symbols-outlined text-4xl text-primary-fixed opacity-70">
                  qr_code_scanner
                </span>
                <p className="text-[11px] font-semibold text-white/80 mt-2 text-center">
                  Align attendee QR pass within target
                </p>
              </div>

              {/* Status footer */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-white/70">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Camera Live
                </span>
                <span>Auto-detect enabled</span>
              </div>
            </div>

            {/* Manual Code Input Form */}
            <form onSubmit={handleManualSubmit} className="w-full mt-6 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Or Type Ticket Pass Code
                </label>
                <span className="text-[10px] text-outline">Format: TW-XXXX-XXXX</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. TW-PK-8942-X7"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                  className="flex-1 py-3 px-4 text-sm font-mono font-bold uppercase tracking-wider text-on-surface bg-surface-container-lowest border border-outline-variant/60 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <Button
                  type="submit"
                  isLoading={loading}
                  disabled={!manualCode.trim()}
                  className="shrink-0"
                >
                  Verify & Admit
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Scan Result & Real-Time Log */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Verification Result Card */}
          {result && (
            <div
              className={`p-6 rounded-3xl border-2 shadow-card animate-in fade-in zoom-in-95 flex flex-col gap-4 ${
                result.success
                  ? 'bg-emerald-50/80 border-emerald-500 text-emerald-900'
                  : result.alreadyCheckedIn
                  ? 'bg-amber-50/80 border-amber-500 text-amber-900'
                  : 'bg-rose-50/80 border-rose-500 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md ${
                    result.success
                      ? 'bg-emerald-600'
                      : result.alreadyCheckedIn
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
                  }`}
                >
                  <span className="material-symbols-outlined text-2xl font-bold">
                    {result.success
                      ? 'check_circle'
                      : result.alreadyCheckedIn
                      ? 'warning'
                      : 'cancel'}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-base font-heading">
                    {result.success
                      ? 'ADMISSION GRANTED'
                      : result.alreadyCheckedIn
                      ? 'ALREADY CHECKED IN'
                      : 'ENTRY DENIED'}
                  </h3>
                  <p className="text-xs font-medium mt-0.5">{result.message}</p>
                </div>
              </div>

              {result.ticket && (
                <div className="p-4 bg-white/80 rounded-2xl border border-black/5 text-xs flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-outline uppercase text-[10px] font-bold">Attendee</span>
                    <span className="font-bold text-on-surface">{result.ticket.holderName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-outline uppercase text-[10px] font-bold">Event</span>
                    <span className="font-bold text-on-surface truncate max-w-[180px]">
                      {result.ticket.eventTitle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-outline uppercase text-[10px] font-bold">Ticket Tier</span>
                    <span className="font-extrabold text-primary">{result.ticket.tierName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-outline uppercase text-[10px] font-bold">Pass Code</span>
                    <span className="font-mono font-bold text-on-surface">{result.ticket.qrCode}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recent Scans Activity */}
          <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col gap-4">
            <h3 className="font-bold text-sm text-on-surface">Recent Gate Scans</h3>

            {scanHistory.length > 0 ? (
              <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto">
                {scanHistory.map((scan, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-surface-container rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          scan.result.success
                            ? 'bg-emerald-500'
                            : scan.result.alreadyCheckedIn
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                      />
                      <span className="font-mono font-bold text-on-surface">{scan.code}</span>
                    </div>
                    <span className="text-[10px] text-outline">{scan.time}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-outline text-center py-6">
                Scanned passes will appear in this real-time gate log.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ScannerPage() {
  return (
    <Suspense fallback={<LoadingState message="Initializing gate scanner..." />}>
      <ScannerContent />
    </Suspense>
  );
}
