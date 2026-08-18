'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { AdminSidebar } from '@/components/common/AdminSidebar';
import { LoadingState } from '@/components/ui/LoadingState';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, userProfile, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      }
    }
  }, [user, userProfile, loading, router]);

  if (loading) {
    return <LoadingState message="Verifying administrative clearance..." />;
  }

  return (
    <div className="flex w-full min-h-[calc(100vh-5rem)] bg-background">
      <AdminSidebar />
      <div className="flex-1 w-full p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {children}
      </div>
    </div>
  );
}
