'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '@/lib/services/notificationService';
import { AppNotification } from '@/types/notification';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      setLoading(true);
      getUserNotifications(user.uid)
        .then((items) => setNotifications(items))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const handleMarkAllRead = async () => {
    if (!user) return;
    await markAllNotificationsAsRead(user.uid);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleItemClick = async (notif: AppNotification) => {
    if (!user || notif.read) return;
    await markNotificationAsRead(user.uid, notif.id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
  };

  if (authLoading || loading) {
    return <LoadingState message="Checking for alerts and updates..." />;
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="w-full max-w-4xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Stay updated with your tickets, orders, and event announcements.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-base">done_all</span>
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="flex flex-col gap-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleItemClick(notif)}
              className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                notif.read
                  ? 'bg-surface-container-lowest border-outline-variant/30 opacity-80'
                  : 'bg-primary/5 border-primary/40 shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    notif.type === 'order'
                      ? 'bg-emerald-50 text-emerald-600'
                      : notif.type === 'ticket'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-tertiary-container/10 text-tertiary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">
                    {notif.type === 'order'
                      ? 'receipt_long'
                      : notif.type === 'ticket'
                      ? 'confirmation_number'
                      : 'notifications'}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-on-surface">{notif.title}</h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[10px] text-outline mt-2 block">
                    {new Date(notif.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              {notif.link && (
                <Link
                  href={notif.link}
                  className="text-xs font-bold text-primary hover:underline shrink-0 flex items-center gap-1 self-center"
                >
                  <span>View</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No notifications"
          description="You're all caught up! Important booking alerts and event updates will appear here."
          icon="notifications_off"
        />
      )}
    </div>
  );
}
