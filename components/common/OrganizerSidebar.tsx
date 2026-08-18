'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';

export const OrganizerSidebar: React.FC = () => {
  const pathname = usePathname();
  const { userProfile, signOut } = useAuth();

  const links = [
    { label: 'Dashboard', href: '/organizer/dashboard', icon: 'dashboard' },
    { label: 'My Events', href: '/organizer/events', icon: 'calendar_month' },
    { label: 'Create Event', href: '/organizer/events/create', icon: 'add_circle' },
    { label: 'Attendees', href: '/organizer/attendees', icon: 'group' },
    { label: 'Sales & Analytics', href: '/organizer/analytics', icon: 'insights' },
    { label: 'QR Ticket Scanner', href: '/organizer/scanner', icon: 'qr_code_scanner' },
  ];

  return (
    <aside className="w-64 bg-surface-container-low border-r border-outline-variant/30 flex flex-col justify-between h-[calc(100vh-5rem)] sticky top-20 py-6 px-4 shrink-0 hidden md:flex">
      <div className="flex flex-col gap-6">
        {/* Organizer info card */}
        <div className="p-3 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center font-bold text-sm">
            <span className="material-symbols-outlined text-xl">store</span>
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-on-surface truncate">
              {userProfile?.fullName || 'Organizer'}
            </h4>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">
              Event Manager
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex flex-col gap-1.5">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-2 pt-4 border-t border-outline-variant/30">
        <Link
          href="/home"
          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Back to TicketWala
        </Link>
      </div>
    </aside>
  );
};
