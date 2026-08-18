'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { user, isOrganizer } = useAuth();

  const items = [
    { label: 'Home', href: user ? '/home' : '/', icon: 'home' },
    { label: 'Explore', href: '/explore', icon: 'explore' },
    { label: 'Tickets', href: '/tickets', icon: 'confirmation_number' },
    { label: 'Saved', href: '/saved', icon: 'favorite' },
    {
      label: isOrganizer ? 'Hub' : 'Profile',
      href: isOrganizer ? '/organizer/dashboard' : user ? '/profile' : '/login',
      icon: isOrganizer ? 'dashboard' : 'person',
    },
  ];

  return (
    <>
      {/* Mobile Top App Bar */}
      <header className="flex md:hidden sticky top-0 z-40 justify-between items-center px-container-margin-mobile h-16 w-full bg-surface/90 backdrop-blur-md border-b border-outline-variant/20 text-on-surface">
        <Link href={user ? '/home' : '/'} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary shadow-sm">
            <span className="material-symbols-outlined text-xl fill-1">confirmation_number</span>
          </div>
          <span className="font-extrabold text-lg tracking-tight text-primary font-heading">
            TicketWala<span className="text-tertiary-container">PK</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {user && (
            <Link
              href="/notifications"
              className="p-2 rounded-full text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-2xl">notifications</span>
            </Link>
          )}
          <Link
            href={user ? "/profile" : "/login"}
            className="p-2 rounded-full text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">person</span>
          </Link>
        </div>
      </header>

      {/* Mobile Persistent Bottom Tab Bar */}
      <nav className="flex md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 bg-surface-container-lowest/90 backdrop-blur-xl border-t border-outline-variant/30 justify-around items-center px-2 shadow-[0px_-4px_20px_rgba(15,23,42,0.06)]">
        {items.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-full transition-all duration-200 ${
                isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <div className="relative flex flex-col items-center">
                <span
                  className={`material-symbols-outlined text-2xl transition-transform ${
                    isActive ? 'scale-110 fill-1 font-bold' : ''
                  }`}
                >
                  {item.icon}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-0.5"></span>
                )}
              </div>
              <span
                className={`text-[10px] font-semibold tracking-tight ${
                  isActive ? 'text-primary font-bold' : 'text-outline'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
