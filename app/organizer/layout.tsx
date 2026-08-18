'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { OrganizerSidebar } from '@/components/common/OrganizerSidebar';
import { LoadingState } from '@/components/ui/LoadingState';

export default function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isOrganizer, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      }
    }
  }, [user, isOrganizer, loading, router]);

  if (loading) {
    return <LoadingState message="Loading Organizer Workspace..." />;
  }

  return (
    <div className="flex w-full min-h-[calc(100vh-5rem)]">
      <OrganizerSidebar />
      <div className="flex-1 w-full p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {children}
      </div>
    </div>
  );
}
