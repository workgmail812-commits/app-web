'use client';

import React, { useState, useEffect } from 'react';
import { getAllOrganizers, toggleOrganizerVerification } from '@/lib/services/adminService';
import { OrganizerProfile } from '@/types/organizer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';

export default function AdminOrganizersPage() {
  const [organizers, setOrganizers] = useState<OrganizerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getAllOrganizers()
      .then((items) => setOrganizers(items))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleVerification = async (org: OrganizerProfile) => {
    setTogglingId(org.userId);
    const newStatus = !org.verified;
    try {
      await toggleOrganizerVerification(org.userId, newStatus);
      setOrganizers((prev) =>
        prev.map((o) => (o.userId === org.userId ? { ...o, verified: newStatus } : o))
      );
    } catch (e) {
      console.warn("Failed to toggle verification:", e);
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return <LoadingState message="Loading organizer verification list..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Organizers & Verification
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Review event organizations and grant official verified partner badges.
        </p>
      </div>

      <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-variant text-outline uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-bold">Organizer / Brand</th>
                <th className="pb-3 font-bold">Contact Email</th>
                <th className="pb-3 font-bold">City</th>
                <th className="pb-3 font-bold">Status</th>
                <th className="pb-3 font-bold text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {organizers.map((org) => (
                <tr key={org.userId} className="hover:bg-surface-container/50 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                        <span className="material-symbols-outlined text-xl">store</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-on-surface flex items-center gap-1">
                          {org.organizationName}
                          {org.verified && (
                            <span className="material-symbols-outlined text-primary text-base fill-1">
                              verified
                            </span>
                          )}
                        </h4>
                        <p className="text-[11px] text-outline line-clamp-1">{org.bio || 'Event Producer'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-on-surface-variant">{org.contactEmail}</td>
                  <td className="py-4 pr-4 text-on-surface-variant">{org.city || 'Lahore'}</td>
                  <td className="py-4 pr-4">
                    <Badge variant={org.verified ? 'success' : 'neutral'} size="sm">
                      {org.verified ? 'Verified Partner' : 'Standard'}
                    </Badge>
                  </td>
                  <td className="py-4 text-right">
                    <Button
                      size="sm"
                      variant={org.verified ? 'outline' : 'primary'}
                      isLoading={togglingId === org.userId}
                      onClick={() => handleToggleVerification(org)}
                      className="text-xs py-1"
                    >
                      {org.verified ? 'Revoke Badge' : 'Verify Organizer'}
                    </Button>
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
