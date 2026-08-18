'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();

  const links = [
    { label: 'Admin Dashboard', href: '/admin/dashboard', icon: 'admin_panel_settings' },
    { label: 'Users Management', href: '/admin/users', icon: 'manage_accounts' },
    { label: 'Organizers', href: '/admin/organizers', icon: 'verified_user' },
    { label: 'Events Moderation', href: '/admin/events', icon: 'event_available' },
    { label: 'Platform Reports', href: '/admin/reports', icon: 'flag' },
    { label: 'System Settings', href: '/admin/settings', icon: 'tune' },
  ];

  return (
    <aside className="w-64 bg-inverse-surface text-inverse-on-surface flex flex-col justify-between h-[calc(100vh-5rem)] sticky top-20 py-6 px-4 shrink-0 hidden md:flex">
      <div className="flex flex-col gap-6">
        <div className="p-3 bg-surface-container-highest/10 rounded-2xl border border-outline/30 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-error/20 text-error flex items-center justify-center font-bold text-sm">
            <span className="material-symbols-outlined text-xl">shield_person</span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-inverse-on-surface">Super Admin</h4>
            <p className="text-[10px] text-outline-variant uppercase tracking-wider">
              Control Center
            </p>
          </div>
        </div>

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
                    : 'text-outline-variant hover:bg-surface-container-highest/10 hover:text-inverse-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-outline/30">
        <Link
          href="/home"
          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-outline-variant hover:text-primary-fixed transition-colors"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Exit Admin
        </Link>
      </div>
    </aside>
  );
};
