'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getUserNotifications } from '@/lib/services/notificationService';
import { AppNotification } from '@/types/notification';

export const DesktopHeader: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userProfile, isOrganizer, isAdmin, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      getUserNotifications(user.uid).then(n => {
        setNotifications(n);
        setUnreadCount(n.filter(item => !item.read).length);
      });
    }
  }, [user]);

  const navLinks = [
    { label: 'Home', href: user ? '/home' : '/' },
    { label: 'Explore', href: '/explore' },
    { label: 'Saved Events', href: '/saved' },
    { label: 'My Tickets', href: '/tickets' },
  ];

  const handleLogout = async () => {
    await signOut();
    setDropdownOpen(false);
    router.push('/');
  };

  return (
    <header className="hidden md:flex sticky top-0 z-40 justify-between items-center px-container-margin-desktop h-20 w-full bg-surface/85 backdrop-blur-md border-b border-outline-variant/30 text-on-surface transition-all duration-300">
      {/* Brand Logo */}
      <Link href={user ? '/home' : '/'} className="flex items-center gap-2.5 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-on-primary shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
          <span className="material-symbols-outlined text-2xl fill-1">confirmation_number</span>
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-xl tracking-tight text-primary font-heading">
            TicketWala<span className="text-tertiary-container ml-1">PK</span>
          </span>
          <span className="text-[10px] font-bold text-outline -mt-1 tracking-widest uppercase">Pakistan</span>
        </div>
      </Link>

      {/* Main Navigation Links */}
      <nav className="flex gap-8 items-center">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold transition-colors duration-150 ${
                isActive
                  ? 'text-primary font-bold border-b-2 border-primary py-1'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {link.label}
            </Link>
          );
        })}

        {isOrganizer && (
          <Link
            href="/organizer/dashboard"
            className={`text-sm font-semibold px-3 py-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-all flex items-center gap-1.5 ${
              pathname.startsWith('/organizer') ? 'ring-2 ring-primary/40' : ''
            }`}
          >
            <span className="material-symbols-outlined text-base">dashboard</span>
            Organizer Hub
          </Link>
        )}

        {isAdmin && (
          <Link
            href="/admin/dashboard"
            className="text-sm font-semibold px-3 py-1.5 rounded-lg bg-rose-50 text-error border border-error/20 hover:bg-rose-100 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">admin_panel_settings</span>
            Admin
          </Link>
        )}
      </nav>

      {/* Right Side Actions */}
      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            {/* Notifications Icon */}
            <Link
              href="/notifications"
              className="relative p-2 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
              title="Notifications"
            >
              <span className="material-symbols-outlined text-2xl">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-tertiary-container text-on-tertiary-container text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* Profile Menu Trigger */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 p-1.5 pr-3 rounded-full hover:bg-surface-container transition-all border border-outline-variant/40"
              >
                <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                  {userProfile?.fullName?.[0] || user.email?.[0] || 'U'}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-on-surface leading-tight">
                    {userProfile?.fullName || 'My Account'}
                  </p>
                  <p className="text-[10px] text-on-surface-variant capitalize">
                    {userProfile?.role || 'Attendee'}
                  </p>
                </div>
                <span className="material-symbols-outlined text-sm text-outline">expand_more</span>
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface-container-lowest rounded-2xl shadow-[0px_12px_32px_rgba(15,23,42,0.15)] border border-outline-variant/30 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-surface-variant">
                    <p className="text-xs font-bold text-on-surface truncate">{userProfile?.fullName}</p>
                    <p className="text-[11px] text-outline truncate">{user.email}</p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-on-surface hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">person</span>
                    Profile
                  </Link>

                  <Link
                    href="/orders"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-on-surface hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">receipt_long</span>
                    Order History
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-on-surface hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">settings</span>
                    Settings
                  </Link>

                  {isOrganizer && (
                    <Link
                      href="/organizer/events/create"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-primary hover:bg-primary/5 transition-colors border-t border-surface-variant"
                    >
                      <span className="material-symbols-outlined text-base">add_circle</span>
                      Create New Event
                    </Link>
                  )}

                  <div className="border-t border-surface-variant mt-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-error hover:bg-rose-50 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">logout</span>
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors px-3 py-2"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              className="bg-primary text-on-primary text-sm font-semibold px-6 py-2.5 rounded-full shadow-md hover:shadow-lg hover:bg-primary-container transition-all"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
